import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: company } = await supabase
    .from("companies")
    .select("*")
    .eq("owner_id", user.id)
    .single();

  const { data: clients, error } = await supabase
    .from("clients")
    .select("*")
    .eq("company_id", company?.id ?? "")
    .order("name");

  if (error) return NextResponse.json({ error: "Erro interno. Tente novamente." }, { status: 500 });

  return NextResponse.json(clients);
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
  const allowedFields = ["name", "document", "phone", "email"];
  const insertData: Record<string, unknown> = { company_id: company.id };
  for (const key of allowedFields) {
    if (body[key] !== undefined) {
      insertData[key] = body[key];
    }
  }

  const { data, error } = await supabase
    .from("clients")
    .insert(insertData)
    .select()
    .single();

  if (error) return NextResponse.json({ error: "Erro interno. Tente novamente." }, { status: 500 });

  return NextResponse.json(data);
}
