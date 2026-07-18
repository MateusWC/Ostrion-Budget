import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { sendSubscriptionThankYou } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { plan_id, payer_email } = await request.json();

    const { data: plan } = await supabase
      .from("plans")
      .select("*")
      .eq("id", plan_id)
      .single();

    if (!plan) return NextResponse.json({ error: "Plano nao encontrado" }, { status: 404 });

    const { data: company } = await supabase
      .from("companies")
      .select("id")
      .eq("owner_id", user.id)
      .single();

    if (!company) return NextResponse.json({ error: "Empresa nao encontrada" }, { status: 400 });

    if (process.env.MERCADOPAGO_SANDBOX_BYPASS === "true") {
      await admin.from("subscriptions").delete().eq("company_id", company.id);
      const { error: subError } = await admin.from("subscriptions").insert({
        company_id: company.id,
        plan_id: plan.id,
        status: "active",
        mercadopago_preapproval_id: `sandbox_${Date.now()}`,
        current_period_start: new Date().toISOString(),
      });
      if (subError) throw subError;
      sendSubscriptionThankYou(user.email!, user.user_metadata?.full_name || "Usuario");
      return NextResponse.json({ sandbox_bypass: true, success: true });
    }

    const token = process.env.MERCADOPAGO_ACCESS_TOKEN || "";
    const isSandbox = token.startsWith("TEST-");
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

    await admin.from("subscriptions").delete().eq("company_id", company.id).eq("status", "pending");

    if (isSandbox) {
      // Sandbox: usar Checkout Pro (preference) que funciona com test users
      const { data: sub } = await admin
        .from("subscriptions")
        .insert({
          company_id: company.id,
          plan_id: plan.id,
          status: "pending",
          current_period_start: new Date().toISOString(),
        })
        .select("id")
        .single();

      if (!sub) throw new Error("Falha ao criar subscription");

      const response = await fetch("https://api.mercadopago.com/checkout/preferences", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: [
            {
              title: `Assinatura ${plan.name} - Ostrion`,
              quantity: 1,
              unit_price: Number(plan.price),
              currency_id: "BRL",
            },
          ],
          back_urls: {
            success: `${siteUrl}/dashboard/planos`,
            failure: `${siteUrl}/dashboard/planos`,
            pending: `${siteUrl}/dashboard/planos`,
          },
          external_reference: JSON.stringify({ subscription_id: sub.id, company_id: company.id, plan_id: plan.id }),
        }),
      });

      const preference = await response.json();
      if (!response.ok) {
        return NextResponse.json({ error: preference.message || "Erro no Mercado Pago" }, { status: 400 });
      }

      return NextResponse.json({
        init_point: preference.init_point,
        sandbox_init_point: preference.sandbox_init_point,
        preference_id: preference.id,
      });

    } else {
      // Producao: usar preapproval (assinatura recorrente)
      const response = await fetch("https://api.mercadopago.com/preapproval", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          reason: `Assinatura ${plan.name} - Ostrion`,
          auto_recurring: {
            frequency: 1,
            frequency_type: "months",
            transaction_amount: plan.price,
            currency_id: "BRL",
          },
          payer_email: payer_email || user.email,
          back_url: `${siteUrl}/dashboard/planos`,
          status: "pending",
          notification_url: `${siteUrl}/api/webhooks/mercadopago`,
        }),
      });

      const preapproval = await response.json();
      if (!response.ok) {
        return NextResponse.json({ error: preapproval.message || "Erro no Mercado Pago" }, { status: 400 });
      }

      await admin.from("subscriptions").insert({
        company_id: company.id,
        plan_id: plan.id,
        status: "pending",
        mercadopago_preapproval_id: preapproval.id,
        current_period_start: new Date().toISOString(),
      });

      return NextResponse.json({
        init_point: preapproval.init_point,
        sandbox_init_point: preapproval.sandbox_init_point,
        preapproval_id: preapproval.id,
      });
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Erro interno";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
