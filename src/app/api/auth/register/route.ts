import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const { user_id, full_name } = await request.json();

    if (!user_id) {
      return NextResponse.json({ error: "user_id required" }, { status: 400 });
    }

    const adminClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    // Verificar se ja tem empresa
    const { data: existing } = await adminClient
      .from("companies")
      .select("id")
      .eq("owner_id", user_id)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ id: existing.id, created: false });
    }

    // Criar empresa
    const { data, error } = await adminClient
      .from("companies")
      .insert({
        owner_id: user_id,
        name: full_name ? `Empresa de ${full_name}` : "Minha Empresa",
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ id: data.id, created: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Erro interno";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
