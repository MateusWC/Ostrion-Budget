import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function friendlyError(error: { code?: string; message: string }): string {
  switch (error.code) {
    case "23503": // foreign_key_violation
      return "Usuario nao encontrado. Tente se cadastrar novamente.";
    case "23505": // unique_violation
      return "Ja existe uma empresa cadastrada para este usuario.";
    case "23514": // check_violation
      return "Dados invalidos fornecidos.";
    default:
      return "Nao foi possivel concluir o cadastro da empresa. Tente novamente em alguns instantes.";
  }
}

export async function POST(request: Request) {
  try {
    const { user_id, full_name } = await request.json();

    if (!user_id) {
      return NextResponse.json({ error: "Dados de cadastro incompletos." }, { status: 400 });
    }

    const adminClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    // Verificar se usuario existe de fato no auth
    const { data: userCheck, error: userError } = await adminClient.auth.admin.getUserById(user_id);
    if (userError || !userCheck?.user) {
      return NextResponse.json(
        { error: "Usuario nao encontrado. Verifique se o cadastro foi concluido corretamente." },
        { status: 404 }
      );
    }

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
      console.error("Erro ao criar empresa:", error);
      return NextResponse.json({ error: friendlyError(error) }, { status: 500 });
    }

    return NextResponse.json({ id: data.id, created: true });
  } catch (err: unknown) {
    console.error("Erro no registro:", err);
    return NextResponse.json(
      { error: "Ocorreu um erro inesperado. Tente novamente em alguns instantes." },
      { status: 500 }
    );
  }
}
