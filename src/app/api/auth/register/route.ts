import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";

function friendlyError(error: { code?: string; message: string }): string {
  switch (error.code) {
    case "23503":
      return "Usuario nao encontrado. Tente se cadastrar novamente.";
    case "23505":
      return "Ja existe uma empresa cadastrada para este usuario.";
    case "23514":
      return "Dados invalidos fornecidos.";
    default:
      return "Nao foi possivel concluir o cadastro da empresa. Tente novamente em alguns instantes.";
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Nao autorizado. Faca login primeiro." }, { status: 401 });
    }

    const { full_name } = await request.json();

    const adminClient = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const { data: existing } = await adminClient
      .from("companies")
      .select("id")
      .eq("owner_id", user.id)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ id: existing.id, created: false });
    }

    const companyName = full_name ? `Empresa de ${full_name}` : "Minha Empresa";
    let lastError: { code?: string; message: string } | null = null;

    for (let attempt = 0; attempt < 3; attempt++) {
      const { data, error } = await adminClient
        .from("companies")
        .insert({ owner_id: user.id, name: companyName })
        .select()
        .single();

      if (!error) {
        return NextResponse.json({ id: data.id, created: true });
      }

      lastError = error;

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
