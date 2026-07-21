import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendSubscriptionThankYou } from "@/lib/email";
import { sendCAPIEvent } from "@/lib/meta-capi";

async function verifySignature(rawBody: string, signature: string | null, dataId: string, requestId: string | null): Promise<boolean> {
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (!secret) {
    console.log("[MP WEBHOOK] MERCADOPAGO_WEBHOOK_SECRET nao configurado — rejeitando");
    return false;
  }
  if (!signature) {
    console.log("[MP WEBHOOK] Assinatura ausente no header — rejeitando");
    return false;
  }
  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);

    // Formato v1: ts=<timestamp>,v1=<hex>
    const v1Match = signature.match(/^ts=(\d+),v1=(.+)$/);
    if (v1Match) {
      const ts = v1Match[1];
      const v1 = v1Match[2];

      // Template oficial do Mercado Pago:
      // id:{data.id};request-id:{x-request-id};ts:{ts};
      // Partes ausentes sao omitidas. data.id minusculo se tiver maiusculas.
      const normalizedId = /[A-Z]/.test(dataId) ? dataId.toLowerCase() : dataId;
      let signedPayload = "";
      if (dataId) signedPayload += `id:${normalizedId};`;
      if (requestId) signedPayload += `request-id:${requestId};`;
      signedPayload += `ts:${ts};`;

      const computed = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(signedPayload)));
      const computedHex = Array.from(computed).map(b => b.toString(16).padStart(2, "0")).join("");

      console.log("[MP WEBHOOK] SIGNATURE_DEBUG", {
        format: "v1",
        ts,
        requestId,
        signedPayload,
        expected: v1.slice(0, 20) + "...",
        computed: computedHex.slice(0, 20) + "...",
        match: v1.toLowerCase() === computedHex.toLowerCase(),
      });

      return v1.toLowerCase() === computedHex.toLowerCase();
    }

    // Formato hex puro: HMAC-SHA256 do body bruto
    const sigBytes = new Uint8Array(signature.match(/.{1,2}/g)!.map(b => parseInt(b, 16)));
    const computed = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(rawBody)));

    if (sigBytes.length !== computed.length) {
      console.log("[MP WEBHOOK] SIGNATURE_DEBUG", {
        format: "hex",
        sigBytesLen: sigBytes.length,
        computedLen: computed.length,
        expectedPreview: signature.slice(0, 20) + "...",
        computedHex: Array.from(computed).map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 20) + "...",
      });
      return false;
    }

    const match = sigBytes.every((b, i) => b === computed[i]);
    console.log("[MP WEBHOOK] SIGNATURE_DEBUG", {
      format: "hex",
      sigBytesLen: sigBytes.length,
      match,
      expectedPreview: signature.slice(0, 20) + "...",
      computedHex: Array.from(computed).map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 20) + "...",
    });
    return match;
  } catch (err) {
    console.log("[MP WEBHOOK] Erro ao verificar assinatura:", err);
    return false;
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, time: new Date().toISOString() });
}

export async function POST(request: Request) {
  const admin = createAdminClient();
  let body: Record<string, unknown> = {};
  let rawBody = "";

  const log = (step: string, data: unknown) => {
    console.log(`[MP WEBHOOK] ${step}`, JSON.stringify(data, null, 2).slice(0, 2000));
  };

  try {
    rawBody = await request.text();
    const signature = request.headers.get("x-signature");
    const requestId = request.headers.get("x-request-id");

    log("HEADER x-signature", signature ? `${signature.slice(0, 20)}...` : "AUSENTE");

    try {
      body = JSON.parse(rawBody);
    } catch {
      body = { raw: rawBody };
    }

    const topic = (body.topic || body.type) as string | undefined;
    const id = ((body.data as Record<string, unknown>)?.id || (body.resource as string)?.split("/").pop()) as string | undefined;

    // data.id do query param da URL — usado no manifest da assinatura
    const url = new URL(request.url);
    const dataIdFromQuery = url.searchParams.get("data.id") || url.searchParams.get("id") || id || "";

    log("PAYLOAD", { topic, id, dataIdFromQuery, action: (body as Record<string, unknown>).action, keys: Object.keys(body) });

    // Insere log e guarda o id para atualizar com company_id/user_id depois
    const { data: logRow } = await admin
      .from("webhook_logs")
      .insert({ topic: topic || "unknown", body })
      .select("id")
      .single();
    const webhookLogId: string | null = logRow?.id ?? null;

    const updateWebhookLog = async (companyId: string | null, userId: string | null) => {
      if (!webhookLogId || (!companyId && !userId)) return;
      await admin.from("webhook_logs")
        .update({ company_id: companyId, user_id: userId })
        .eq("id", webhookLogId);
    };

    if (!topic || !id) {
      log("PULO", "Sem topic ou id — ignorando");
      return NextResponse.json({ received: true });
    }

    const validSignature = await verifySignature(rawBody, signature, dataIdFromQuery, requestId);
    log("SIGNATURE", { valid: validSignature });
    if (!validSignature) {
      return NextResponse.json({ received: true });
    }

    if (topic === "subscription_preapproval" || topic === "preapproval") {
      log("PROCESSANDO", { type: "preapproval", id });
      const mpResponse = await fetch(
        `https://api.mercadopago.com/preapproval/${id}`,
        { headers: { Authorization: `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}` } }
      );

      log("MP_RESPONSE", { ok: mpResponse.ok, status: mpResponse.status });

      if (!mpResponse.ok) {
        log("MP_ERRO", "Preapproval nao encontrado no MP");
      } else {
        const preapproval = await mpResponse.json();
        log("PREAPPROVAL", { status: preapproval.status, id: preapproval.id });

        const statusMap: Record<string, string> = {
          authorized: "active",
          pending: "pending",
          paused: "past_due",
          cancelled: "cancelled",
        };

        const newStatus = statusMap[preapproval.status] || "pending";

        const { data: currentSub } = await admin
          .from("subscriptions")
          .select("status, current_period_end, company_id")
          .eq("mercadopago_preapproval_id", preapproval.id)
          .maybeSingle();

        // Vincula webhook_log ao dono da subscription
        if (currentSub?.company_id) {
          const { data: comp } = await admin.from("companies").select("owner_id").eq("id", currentSub.company_id).maybeSingle();
          await updateWebhookLog(currentSub.company_id, comp?.owner_id ?? null);
        }

        const nowIso = new Date().toISOString();

        // Regra de cancelamento SaaS:
        // - Se o preapproval vir "cancelled" e a subscription estava ativa com
        //   periodo valido, marca como cancelled MAS mantem o current_period_end
        //   existente. Assim o usuario continua com acesso ate o fim do periodo pago.
        // - So sobrescreve current_period_start/end se o preapproval trouxer datas validas.
        const isDowngradeToCancelled =
          newStatus === "cancelled" && currentSub?.status === "active";

        const updatePayload: Record<string, unknown> = {
          status: newStatus,
          mercadopago_subscription_id: preapproval.id,
          updated_at: nowIso,
        };

        if (isDowngradeToCancelled) {
          // Mantem o periodo existente — usuario continua com acesso ate current_period_end
          log("PREAPPROVAL_CANCEL_KEEP_PERIOD", {
            currentPeriodEnd: currentSub?.current_period_end,
            reason: "usuario cancelou mas ainda tem periodo pago",
          });
        } else {
          // Atualiza datas so se o preapproval trouxer valores validos
          if (preapproval.auto_recurring?.start_date) {
            updatePayload.current_period_start = new Date(preapproval.auto_recurring.start_date).toISOString();
          }
          if (preapproval.auto_recurring?.end_date) {
            updatePayload.current_period_end = new Date(preapproval.auto_recurring.end_date).toISOString();
          }
        }

        const { error } = await admin
          .from("subscriptions")
          .update(updatePayload)
          .eq("mercadopago_preapproval_id", preapproval.id);

        log("DB_UPDATE", { newStatus, isDowngradeToCancelled, error: error?.message || null });
      }
    }

    if (topic === "payment") {
      log("PROCESSANDO", { type: "payment", id });

      const mpResponse = await fetch(
        `https://api.mercadopago.com/v1/payments/${id}`,
        { headers: { Authorization: `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}` } }
      );

      log("MP_RESPONSE", { ok: mpResponse.ok, status: mpResponse.status });

      if (mpResponse.ok) {
        const payment = await mpResponse.json();

        const mpSubscriptionId = payment.point_of_interaction?.transaction_data?.subscription_id;
        const extRef = payment.external_reference;
        const preapprovalId = payment.preapproval_id || payment.order?.id;

        log("PAYMENT_DADOS", {
          paymentId: payment.id,
          status: payment.status,
          amount: payment.transaction_amount,
          external_reference: extRef,
          mpSubscriptionId,
          preapprovalId,
        });

        let subscription: { id: string; company_id: string } | null = null;

        // 1. external_reference
        if (extRef) {
          let ref: { subscription_id?: string } = {};
          try { ref = JSON.parse(extRef); } catch { /* ignora */ }
          log("ESTRATEGIA_1", { ref });
          if (ref.subscription_id) {
            const { data } = await admin.from("subscriptions").select("id, company_id").eq("id", ref.subscription_id).maybeSingle();
            subscription = data;
            log("ESTRATEGIA_1_RESULT", { found: !!data });
          }
        } else {
          log("ESTRATEGIA_1", { skip: "external_reference ausente" });
        }

        // 2. point_of_interaction.transaction_data.subscription_id
        if (!subscription && mpSubscriptionId) {
          log("ESTRATEGIA_2", { mpSubscriptionId });
          const { data } = await admin.from("subscriptions").select("id, company_id").eq("mercadopago_preapproval_id", mpSubscriptionId).maybeSingle();
          subscription = data;
          log("ESTRATEGIA_2_RESULT", { found: !!data });
        } else {
          log("ESTRATEGIA_2", { skip: mpSubscriptionId ? "ja encontrou" : "mpSubscriptionId ausente" });
        }

        // 3. preapproval_id direto
        if (!subscription && preapprovalId) {
          log("ESTRATEGIA_3", { preapprovalId });
          const { data } = await admin.from("subscriptions").select("id, company_id").eq("mercadopago_preapproval_id", preapprovalId).maybeSingle();
          subscription = data;
          log("ESTRATEGIA_3_RESULT", { found: !!data });
        } else {
          log("ESTRATEGIA_3", { skip: subscription ? "ja encontrou" : "preapprovalId ausente" });
        }

        if (subscription) {
          log("SUBSCRIPTION_ENCONTRADA", subscription);

          // Vincula webhook_log ao dono da subscription
          const { data: comp } = await admin.from("companies").select("owner_id").eq("id", subscription.company_id).maybeSingle();
          await updateWebhookLog(subscription.company_id, comp?.owner_id ?? null);

          const { error: payError } = await admin.from("payments").insert({
            subscription_id: subscription.id,
            company_id: subscription.company_id,
            mercadopago_payment_id: payment.id?.toString(),
            status: payment.status,
            amount: payment.transaction_amount,
            paid_at: payment.status === "approved" ? new Date().toISOString() : null,
          });

          log("PAYMENT_INSERT", { error: payError?.message || null });

          if (payment.status === "approved") {
            const now = new Date();
            const periodEnd = new Date(now);
            periodEnd.setDate(periodEnd.getDate() + 30);

            const { error: updError } = await admin
              .from("subscriptions")
              .update({
                status: "active",
                current_period_start: now.toISOString(),
                current_period_end: periodEnd.toISOString(),
                mercadopago_subscription_id: mpSubscriptionId || payment.id?.toString(),
                updated_at: now.toISOString(),
              })
              .eq("id", subscription.id);

            log("SUBSCRIPTION_ATIVADA", { error: updError?.message || null, periodEnd });

            // Enviar email + CAPI Subscribe event
            const { data: company } = await admin.from("companies").select("owner_id").eq("id", subscription.company_id).single();
            if (company?.owner_id) {
              const { data: profile } = await admin.from("profiles").select("full_name").eq("id", company.owner_id).single();
              const { data: authUser } = await admin.auth.admin.getUserById(company.owner_id);
              if (authUser?.user?.email) {
                await sendSubscriptionThankYou(authUser.user.email, profile?.full_name || "Usuario");
                log("EMAIL_ENVIADO", { to: authUser.user.email });

                // CAPI: Subscribe event (server-side, burla ad blockers)
                const eventId = `sub_${subscription.id}_${Date.now()}`;
                await sendCAPIEvent("Subscribe", {
                  eventId,
                  email: authUser.user.email,
                  value: payment.transaction_amount,
                  currency: "BRL",
                  requestData: request,
                });
                log("CAPI_SUBSCRIBE", { eventId, email: authUser.user.email });
              }
            }
          } else if (payment.status === "refunded" || payment.status === "charged_back") {
            // Reembolso ou chargeback — cancelar a subscription imediatamente
            const now = new Date();
            const { error: refundError } = await admin
              .from("subscriptions")
              .update({
                status: "cancelled",
                current_period_end: now.toISOString(),
                updated_at: now.toISOString(),
              })
              .eq("id", subscription.id);

            log("SUBSCRIPTION_CANCELADA_REEMBOLSO", {
              paymentStatus: payment.status,
              error: refundError?.message || null,
            });
          } else {
            log("PAGAMENTO_NAO_APROVADO", { status: payment.status });
          }
        } else {
          log("SUBSCRIPTION_NAO_ENCONTRADA", "Nenhuma estrategia encontrou subscription — verifique se mercadopago_preapproval_id esta salvo corretamente");
        }
      } else {
        log("MP_ERRO", `Status ${mpResponse.status}`);
      }
    }

    if (topic !== "payment" && topic !== "subscription_preapproval" && topic !== "preapproval") {
      log("TOPIC_NAO_PROCESSADO", { topic });
    }

    return NextResponse.json({ received: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Erro interno";
    console.error("[MP WEBHOOK] ERRO:", message, err instanceof Error ? err.stack : "");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
