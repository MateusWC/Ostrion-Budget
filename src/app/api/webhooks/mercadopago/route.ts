import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function verifySignature(rawBody: string, signature: string | null): Promise<boolean> {
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (!secret || !signature) {
    console.log("[MP WEBHOOK] Secret ausente ou sem assinatura — permitindo");
    return true;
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
    return true;
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, time: new Date().toISOString() });
}

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-signature");

    let body: Record<string, unknown>;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    // Notificacoes de teste do simulador nao precisam de assinatura
    if ((body.type as string) !== "test") {
      if (!(await verifySignature(rawBody, signature))) {
        console.log("[MP WEBHOOK] Assinatura invalida");
        return NextResponse.json({ error: "Invalid signature" }, { status: 403 });
      }
    }
    const topic = (body.topic || body.type) as string;
    const id = ((body.data as Record<string, unknown>)?.id || (body.resource as string)?.split("/").pop()) as string;

    console.log("[MP WEBHOOK]", JSON.stringify({ topic, id, body }, null, 2));

    const admin = createAdminClient();
    await admin.from("webhook_logs").insert({ topic, body: body as Record<string, unknown> });

    if (!topic || !id) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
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

        // Tentar encontrar subscription pelo external_reference (preference) ou preapproval_id
        let ref: { subscription_id?: string; company_id?: string } = {};
        try {
          ref = JSON.parse(payment.external_reference || "{}");
        } catch { /* ignora */ }

        const lookupId = ref.subscription_id || null;
        const preapprovalLookup = payment.preapproval_id || payment.order?.id;

        let subscription: { id: string; company_id: string } | null = null;

        if (lookupId) {
          const { data } = await admin.from("subscriptions").select("id, company_id").eq("id", lookupId).maybeSingle();
          subscription = data;
        } else if (preapprovalLookup) {
          const { data } = await admin.from("subscriptions").select("id, company_id").eq("mercadopago_preapproval_id", preapprovalLookup).maybeSingle();
          subscription = data;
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
                mercadopago_subscription_id: payment.id?.toString(),
                updated_at: now.toISOString(),
              })
              .eq("id", subscription.id);
          }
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
