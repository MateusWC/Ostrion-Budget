import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

async function verifyBudgetOwnership(supabase: Awaited<ReturnType<typeof createClient>>, budgetId: string, userId: string) {
  const { data: company } = await supabase
    .from("companies")
    .select("id")
    .eq("owner_id", userId)
    .single();

  if (!company) return null;

  const { data: budget } = await supabase
    .from("budgets")
    .select("id")
    .eq("id", budgetId)
    .eq("company_id", company.id)
    .single();

  return budget ? company.id : null;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const companyId = await verifyBudgetOwnership(supabase, id, user.id);
  if (!companyId) return NextResponse.json({ error: "Budget not found" }, { status: 404 });

  const body = await request.json();
  const items = Array.isArray(body) ? body : [body];

  const insertData = items.map((item: Record<string, unknown>, index: number) => ({
    budget_id: id,
    description: String(item.description || ""),
    quantity: Number(item.quantity) || 0,
    unit_price: Number(item.unit_price) || 0,
    total: Number(item.total) || 0,
    order_index: item.order_index ?? index,
  }));

  const { data, error } = await supabase
    .from("budget_items")
    .insert(insertData)
    .select();

  if (error) return NextResponse.json({ error: "Erro interno. Tente novamente." }, { status: 500 });

  return NextResponse.json(data);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const companyId = await verifyBudgetOwnership(supabase, id, user.id);
  if (!companyId) return NextResponse.json({ error: "Budget not found" }, { status: 404 });

  const body = await request.json();

  await supabase.from("budget_items").delete().eq("budget_id", id);

  const items = body.items || [];
  if (items.length > 0) {
    const insertData = items.map((item: Record<string, unknown>, index: number) => ({
      budget_id: id,
      description: String(item.description || ""),
      quantity: Number(item.quantity) || 0,
      unit_price: Number(item.unit_price) || 0,
      total: Number(item.total) || 0,
      order_index: index,
    }));

    const { error } = await supabase.from("budget_items").insert(insertData);
    if (error) return NextResponse.json({ error: "Erro interno. Tente novamente." }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
