import { supabase } from "@/lib/supabase";

const FREE_PLAN_ID = "8c02bd5d-8a8c-43e9-9f44-a36316ac7e15";

export async function getCurrentPlan(companyId: string): Promise<{ name: string; isFree: boolean; planId: string | null }> {
  const { data: sub } = await supabase
    .from("subscriptions")
    .select("plan_id, status, current_period_end")
    .eq("company_id", companyId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  // Ativo se: status = active OU (status = cancelled com periodo ainda valido)
  let isActive = sub?.status === "active";
  if (sub?.status === "cancelled" && sub.current_period_end) {
    isActive = new Date(sub.current_period_end).getTime() > Date.now();
  }

  const planId = isActive ? sub?.plan_id : null;
  const isFree = !planId || planId === FREE_PLAN_ID;

  return { name: isFree ? "Gratuito" : "Pago", isFree, planId };
}

export async function getMonthlyBudgetCount(companyId: string): Promise<number> {
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const { count } = await supabase
    .from("budgets")
    .select("*", { count: "exact", head: true })
    .eq("company_id", companyId)
    .gte("created_at", startOfMonth.toISOString());

  return count ?? 0;
}
