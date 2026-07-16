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

    // Verificar se ja tem empresa
    const { data: existing } = await adminClient
      .from("companies")
      .select("id")
      .eq("owner_id", user_id)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ id: existing.id, created: false });
    }

    // Criar empresa (com retry em caso de atraso de replicacao do auth.users)
    const companyName = full_name ? `Empresa de ${full_name}` : "Minha Empresa";
    let lastError: { code?: string; message: string } | null = null;

    for (let attempt = 0; attempt < 3; attempt++) {
      const { data, error } = await adminClient
        .from("companies")
        .insert({ owner_id: user_id, name: companyName })
        .select()
        .single();

      if (!error) {
        return NextResponse.json({ id: data.id, created: true });
      }

      lastError = error;

      // Se for foreign key violation, o auth.users pode ainda nao ter propagado - tenta de novo
      if (error.code === "23503" && attempt < 2) {
        await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
        continue;
      }
      break;
    }

    console.error("Erro ao criar empresa:", lastError);
    return NextResponse.json(
      { error: lastError ? friendlyError(lastError) : "Erro desconhecido." },
      { status: 500 }
    );
  } catch (err: unknown) {
    console.error("Erro no registro:", err);
    return NextResponse.json(
      { error: "Ocorreu um erro inesperado. Tente novamente em alguns instantes." },
      { status: 500 }
    );
  }
}
