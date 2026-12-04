import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

async function getCompanyId(supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  const { data } = await supabase
    .from("companies")
    .select("id")
    .eq("owner_id", userId)
    .single();
  return data?.id;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const companyId = await getCompanyId(supabase, user.id);
  if (!companyId) return NextResponse.json({ error: "Company not found" }, { status: 403 });

  const { data: budget, error } = await supabase
    .from("budgets")
    .select("*")
    .eq("id", id)
    .eq("company_id", companyId)
    .single();

  if (error) return NextResponse.json({ error: "Nao encontrado." }, { status: 404 });

  const { data: items } = await supabase
    .from("budget_items")
    .select("*")
    .eq("budget_id", id)
    .order("order_index");

  return NextResponse.json({ ...budget, items: items || [] });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const companyId = await getCompanyId(supabase, user.id);
  if (!companyId) return NextResponse.json({ error: "Company not found" }, { status: 403 });

  const body = await request.json();
  const allowedFields = ["status", "client_name", "client_document", "client_phone", "client_email", "valid_until", "payment_terms", "notes", "discount"];
  const updateData: Record<string, unknown> = {};
  for (const key of allowedFields) {
    if (body[key] !== undefined) {
      updateData[key] = body[key];
    }
  }
  updateData.updated_at = new Date().toISOString();

  if (body.status === "sent") {
    const { data: current } = await supabase
      .from("budgets")
      .select("public_token")
      .eq("id", id)
      .eq("company_id", companyId)
      .single();

    if (current && !current.public_token) {
      updateData.public_token = crypto.randomUUID();
    }
  }

  const { data, error } = await supabase
    .from("budgets")
    .update(updateData)
    .eq("id", id)
    .eq("company_id", companyId)
    .select()
    .single();

  if (error) return NextResponse.json({ error: "Erro interno. Tente novamente." }, { status: 500 });

  return NextResponse.json(data);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const companyId = await getCompanyId(supabase, user.id);
  if (!companyId) return NextResponse.json({ error: "Company not found" }, { status: 403 });

  const { error } = await supabase
    .from("budgets")
    .delete()
    .eq("id", id)
    .eq("company_id", companyId);

  if (error) return NextResponse.json({ error: "Erro interno. Tente novamente." }, { status: 500 });

  return NextResponse.json({ success: true });
}
