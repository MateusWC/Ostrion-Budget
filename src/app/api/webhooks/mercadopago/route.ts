import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const topic = body.topic || body.type;
    const id = body.data?.id || body.resource?.split("/").pop();

    if (!topic || !id) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const supabase = await createClient();

    if (topic === "subscription_preapproval" || topic === "preapproval") {
      // Buscar detalhes da notificacao no Mercado Pago
      const mpResponse = await fetch(
        `https://api.mercadopago.com/preapproval/${id}`,
        {
          headers: {
            Authorization: `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}`,
          },
        }
      );

      if (!mpResponse.ok) {
        return NextResponse.json({ error: "Failed to fetch preapproval" }, { status: 500 });
      }

      const preapproval = await mpResponse.json();

      // Atualizar subscription no banco
      const statusMap: Record<string, string> = {
        authorized: "active",
        pending: "pending",
        paused: "past_due",
        cancelled: "cancelled",
      };

      const newStatus = statusMap[preapproval.status] || "pending";

      const { error } = await supabase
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

        const { data: subscription } = await supabase
          .from("subscriptions")
          .select("id, company_id")
          .eq("mercadopago_preapproval_id", payment.order?.id || payment.metadata?.preapproval_id)
          .maybeSingle();

        if (subscription) {
          await supabase.from("payments").insert({
            subscription_id: subscription.id,
            company_id: subscription.company_id,
            mercadopago_payment_id: payment.id?.toString(),
            status: payment.status,
            amount: payment.transaction_amount,
            paid_at: payment.status === "approved" ? new Date().toISOString() : null,
          });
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
