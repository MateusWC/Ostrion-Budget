import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await request.json();

  // body pode ser um array ou um objeto unico
  const items = Array.isArray(body) ? body : [body];

  const insertData = items.map((item: Record<string, unknown>, index: number) => ({
    budget_id: id,
    description: item.description,
    quantity: item.quantity,
    unit_price: item.unit_price,
    total: item.total,
    order_index: item.order_index ?? index,
  }));

  const { data, error } = await supabase
    .from("budget_items")
    .insert(insertData)
    .select();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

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
  const body = await request.json();

  // Deletar itens existentes e recriar (estrategia de replace)
  await supabase.from("budget_items").delete().eq("budget_id", id);

  const items = body.items || [];
  if (items.length > 0) {
    const insertData = items.map((item: Record<string, unknown>, index: number) => ({
      budget_id: id,
      description: item.description,
      quantity: item.quantity,
      unit_price: item.unit_price,
      total: item.total,
      order_index: index,
    }));

    const { error } = await supabase.from("budget_items").insert(insertData);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
