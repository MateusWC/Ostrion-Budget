import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: company } = await supabase
    .from("companies")
    .select("id")
    .eq("owner_id", user.id)
    .single();

  if (!company) return NextResponse.json([], { status: 200 });

  const { data, error } = await supabase
    .from("budgets")
    .select("*")
    .eq("company_id", company.id)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: "Erro interno. Tente novamente." }, { status: 500 });

  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: company } = await supabase
    .from("companies")
    .select("id")
    .eq("owner_id", user.id)
    .single();

  if (!company) return NextResponse.json({ error: "Empresa nao encontrada" }, { status: 400 });

  const body = await request.json();
  const allowedFields = ["client_name", "client_document", "client_phone", "client_email", "client_id", "status", "total", "valid_until", "payment_terms", "notes", "discount", "public_token"];
  const insertData: Record<string, unknown> = {
    company_id: company.id,
    created_by: user.id,
  };
  for (const key of allowedFields) {
    if (body[key] !== undefined) {
      insertData[key] = body[key];
    }
  }

  const { data, error } = await supabase
    .from("budgets")
    .insert(insertData)
    .select()
    .single();

  if (error) return NextResponse.json({ error: "Erro interno. Tente novamente." }, { status: 500 });

  return NextResponse.json(data);
}
