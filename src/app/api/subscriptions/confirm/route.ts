import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { payment_id, preapproval_id } = await request.json();

    const { data: company } = await supabase
      .from("companies")
      .select("id")
      .eq("owner_id", user.id)
      .single();

    if (!company) return NextResponse.json({ error: "Empresa nao encontrada" }, { status: 400 });

    // Confirmacao via preapproval (assinatura recorrente)
    if (preapproval_id && !payment_id) {
      const mpResponse = await fetch(`https://api.mercadopago.com/preapproval/${preapproval_id}`, {
        headers: { Authorization: `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}` },
      });

      if (!mpResponse.ok) {
        return NextResponse.json({ error: "Preapproval nao encontrado" }, { status: 404 });
      }

      const preapproval = await mpResponse.json();

      if (preapproval.status === "authorized") {
        const now = new Date();
        const periodEnd = new Date(now);
        periodEnd.setDate(periodEnd.getDate() + 30);

        await admin
          .from("subscriptions")
          .update({
            status: "active",
            current_period_start: now.toISOString(),
            current_period_end: periodEnd.toISOString(),
            mercadopago_subscription_id: preapproval.id,
            updated_at: now.toISOString(),
          })
          .eq("mercadopago_preapproval_id", preapproval_id);

        return NextResponse.json({ status: "active", activated: true });
      }

      return NextResponse.json({ status: preapproval.status, activated: false });
    }

    // Confirmacao via payment_id (Checkout Pro)
    if (!payment_id) return NextResponse.json({ error: "payment_id ou preapproval_id ausente" }, { status: 400 });

    // Verificar pagamento no Mercado Pago
    const mpResponse = await fetch(`https://api.mercadopago.com/v1/payments/${payment_id}`, {
      headers: { Authorization: `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}` },
    });

    if (!mpResponse.ok) {
      return NextResponse.json({ error: "Pagamento nao encontrado" }, { status: 404 });
    }

    const payment = await mpResponse.json();

    let ref: { subscription_id?: string; company_id?: string; plan_id?: string } = {};
    try {
      ref = JSON.parse(payment.external_reference || "{}");
    } catch {
      ref = {};
    }

    if (!ref.subscription_id || !ref.company_id) {
      return NextResponse.json({ error: "Referencia invalida" }, { status: 400 });
    }

    if (ref.company_id !== company.id) {
      return NextResponse.json({ error: "Empresa invalida" }, { status: 403 });
    }

    if (payment.status !== "approved") {
      return NextResponse.json({ status: payment.status, activated: false });
    }

    // Registrar pagamento (evita duplicata)
    const { data: existing } = await admin
      .from("payments")
      .select("id")
      .eq("mercadopago_payment_id", payment.id?.toString())
      .maybeSingle();

    if (!existing) {
      await admin.from("payments").insert({
        subscription_id: ref.subscription_id,
        company_id: ref.company_id,
        mercadopago_payment_id: payment.id?.toString(),
        status: payment.status,
        amount: payment.transaction_amount,
        paid_at: new Date().toISOString(),
      });
    }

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
      .eq("id", ref.subscription_id);

    return NextResponse.json({ status: "approved", activated: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Erro interno";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
