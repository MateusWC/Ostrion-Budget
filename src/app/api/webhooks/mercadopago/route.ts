import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendSubscriptionThankYou } from "@/lib/email";

async function verifySignature(rawBody: string, signature: string | null): Promise<boolean> {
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
    const sigBytes = new Uint8Array(signature.match(/.{1,2}/g)!.map(b => parseInt(b, 16)));
    const computed = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(rawBody)));
    if (sigBytes.length !== computed.length) {
      console.log("[MP WEBHOOK] Assinatura tamanho diferente: esperado", sigBytes.length, "recebido", computed.length);
      return false;
    }
    const match = sigBytes.every((b, i) => b === computed[i]);
    if (!match) console.log("[MP WEBHOOK] Assinatura nao confere");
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

  try {
    rawBody = await request.text();
    const signature = request.headers.get("x-signature");

    // Sempre tenta logar o payload recebido, seja qual for o formato
    try {
      body = JSON.parse(rawBody);
    } catch {
      body = { raw: rawBody };
    }

    const topic = (body.topic || body.type) as string | undefined;
    const id = ((body.data as Record<string, unknown>)?.id || (body.resource as string)?.split("/").pop()) as string | undefined;

    console.log("[MP WEBHOOK]", JSON.stringify({ topic, id, body }, null, 2));

    // Armazena SEMPRE, sem exceção, independente do tipo ou validade
    await admin.from("webhook_logs").insert({ topic: topic || "unknown", body });

    if (!topic || !id) {
      return NextResponse.json({ received: true });
    }

    const validSignature = await verifySignature(rawBody, signature);
    if (!validSignature) {
      console.log("[MP WEBHOOK] Assinatura invalida — payload logado mas nao processado");
      return NextResponse.json({ received: true });
    }

    if (topic === "subscription_preapproval" || topic === "preapproval") {
      const mpResponse = await fetch(
        `https://api.mercadopago.com/preapproval/${id}`,
        {
          headers: {
            Authorization: `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}`,
          },
        }
      );

      if (!mpResponse.ok) {
        console.log("[MP WEBHOOK] Preapproval nao encontrado (simulacao):", id);
      } else {
        const preapproval = await mpResponse.json();

        const statusMap: Record<string, string> = {
          authorized: "active",
          pending: "pending",
          paused: "past_due",
          cancelled: "cancelled",
        };

        const newStatus = statusMap[preapproval.status] || "pending";

        const { error } = await admin
          .from("subscriptions")
          .update({
            status: newStatus,
            current_period_start: preapproval.auto_recurring?.start_date
              ? new Date(preapproval.auto_recurring.start_date).toISOString()
              : undefined,
            current_period_end: preapproval.auto_recurring?.end_date
              ? new Date(preapproval.auto_recurring.end_date).toISOString()
              : undefined,
            mercadopago_subscription_id: preapproval.id,
            updated_at: new Date().toISOString(),
          })
          .eq("mercadopago_preapproval_id", preapproval.id);

        if (error) {
          console.error("Erro ao atualizar subscription:", error);
        }
      }
    }

    if (topic === "payment") {
      const mpResponse = await fetch(
        `https://api.mercadopago.com/v1/payments/${id}`,
        {
          headers: {
            Authorization: `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}`,
          },
        }
      );

      if (mpResponse.ok) {
        const payment = await mpResponse.json();

        // Buscar subscription via multiple estrategias
        let subscription: { id: string; company_id: string } | null = null;

        // 1. external_reference (definido na criacao da preference)
        let ref: { subscription_id?: string } = {};
        try {
          ref = JSON.parse(payment.external_reference || "{}");
        } catch { /* ignora */ }

        if (ref.subscription_id) {
          const { data } = await admin.from("subscriptions").select("id, company_id").eq("id", ref.subscription_id).maybeSingle();
          subscription = data;
        }

        // 2. subscription_id dentro de point_of_interaction.transaction_data
        if (!subscription) {
          const mpSubscriptionId = payment.point_of_interaction?.transaction_data?.subscription_id;
          if (mpSubscriptionId) {
            const { data } = await admin.from("subscriptions").select("id, company_id").eq("mercadopago_preapproval_id", mpSubscriptionId).maybeSingle();
            subscription = data;
          }
        }

        // 3. preapproval_id direto no payment
        if (!subscription) {
          const preapprovalId = payment.preapproval_id || payment.order?.id;
          if (preapprovalId) {
            const { data } = await admin.from("subscriptions").select("id, company_id").eq("mercadopago_preapproval_id", preapprovalId).maybeSingle();
            subscription = data;
          }
        }

        if (subscription) {
          await admin.from("payments").insert({
            subscription_id: subscription.id,
            company_id: subscription.company_id,
            mercadopago_payment_id: payment.id?.toString(),
            status: payment.status,
            amount: payment.transaction_amount,
            paid_at: payment.status === "approved" ? new Date().toISOString() : null,
          });

          if (payment.status === "approved") {
            const now = new Date();
            const periodEnd = new Date(now);
            periodEnd.setDate(periodEnd.getDate() + 30);

            await admin
              .from("subscriptions")
              .update({
                status: "active",
                current_period_start: now.toISOString(),
                current_period_end: periodEnd.toISOString(),
                mercadopago_subscription_id: payment.point_of_interaction?.transaction_data?.subscription_id || payment.id?.toString(),
                updated_at: now.toISOString(),
              })
              .eq("id", subscription.id);

            // Enviar email de agradecimento
            const { data: company } = await admin.from("companies").select("owner_id").eq("id", subscription.company_id).single();
            if (company?.owner_id) {
              const { data: profile } = await admin.from("profiles").select("full_name").eq("id", company.owner_id).single();
              const { data: authUser } = await admin.auth.admin.getUserById(company.owner_id);
              if (authUser?.user?.email) {
                await sendSubscriptionThankYou(authUser.user.email, profile?.full_name || "Usuario");
              }
            }
          }
        } else {
          console.log("[MP WEBHOOK] Nao foi possivel encontrar subscription para payment", id);
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Erro interno";
    console.error("Webhook error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
