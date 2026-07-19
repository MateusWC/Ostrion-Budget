import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function POST() {
  try {
    const supabase = await createClient();
    const admin = createAdminClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data: company } = await supabase
      .from("companies")
      .select("id")
      .eq("owner_id", user.id)
      .single();

    if (!company) return NextResponse.json({ error: "Empresa nao encontrada" }, { status: 400 });

    // Busca a subscription mais recente da company (ativa OU cancelada com periodo valido)
    // — o webhook do MP pode ter chegado antes e setado cancelled mantendo o periodo
    const { data: sub } = await supabase
      .from("subscriptions")
      .select("id, mercadopago_preapproval_id, status, current_period_end")
      .eq("company_id", company.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (process.env.MERCADOPAGO_SANDBOX_BYPASS === "true") {
      await admin.from("subscriptions").delete().eq("company_id", company.id);
      return NextResponse.json({ sandbox_bypass: true, success: true });
    }

    if (sub?.mercadopago_preapproval_id) {
      await fetch(`https://api.mercadopago.com/preapproval/${sub.mercadopago_preapproval_id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: "cancelled" }),
      });
    }

    // Marca como cancelled mantendo o current_period_end existente
    // (usuario continua com acesso ate o fim do periodo ja pago)
    await admin
      .from("subscriptions")
      .update({ status: "cancelled", updated_at: new Date().toISOString() })
      .eq("company_id", company.id)
      .eq("id", sub?.id ?? "");

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Erro interno";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
