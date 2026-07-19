import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("companies")
    .select("*")
    .eq("owner_id", user.id)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 404 });

  return NextResponse.json(data);
}

export async function PUT(request: Request) {
  console.log("[API COMPANY] PUT iniciado");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  console.log("[API COMPANY] auth", { userId: user?.id });
  if (!user) {
    console.log("[API COMPANY] nao autorizado");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  console.log("[API COMPANY] body recebido", body);
  const allowedFields = ["name", "document"];
  const updateData: Record<string, unknown> = {};
  for (const key of allowedFields) {
    if (body[key] !== undefined) {
      updateData[key] = body[key];
    }
  }
  console.log("[API COMPANY] updateData", updateData);

  const { data, error } = await supabase
    .from("companies")
    .update(updateData)
    .eq("owner_id", user.id)
    .select()
    .single();

  if (error) {
    console.log("[API COMPANY] erro update:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  console.log("[API COMPANY] sucesso", { id: data?.id, name: data?.name });
  return NextResponse.json(data);
}
