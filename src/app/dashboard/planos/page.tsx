"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import type { Plan, Subscription } from "@/types";

export default function PlanosPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: company } = await supabase
        .from("companies")
        .select("id")
        .eq("owner_id", user.id)
        .single();

      const [planResult, subResult] = await Promise.all([
        supabase.from("plans").select("*").order("price"),
        company
          ? supabase.from("subscriptions").select("*").eq("company_id", company.id).eq("status", "active").maybeSingle()
          : Promise.resolve({ data: null }),
      ]);

      setPlans(planResult.data || []);
      setSubscription(subResult.data);
      setSelectedPlan(subResult.data?.plan_id || null);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Planos e Assinatura</h1>
        <p className="text-gray-500 mt-1">Escolha o plano ideal para o seu negocio</p>
      </div>

      {/* Plano atual */}
      {subscription && (
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 mb-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Plano atual</p>
              <p className="text-2xl font-bold">{plans.find((p) => p.id === subscription.plan_id)?.name || "Ativo"}</p>
              <p className="text-blue-100 text-sm mt-1">
                R$ {plans.find((p) => p.id === subscription.plan_id)?.price?.toFixed(2)},00/mes — status: {subscription.status}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-blue-100 mb-2">Assinatura ativa</p>
              <Link
                href="/dashboard/assinatura"
                className="px-4 py-2 bg-white/20 text-white text-sm rounded-lg hover:bg-white/30 transition"
              >
                Gerenciar
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Cards de planos */}
      <div className="grid md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const isCurrent = subscription?.plan_id === plan.id;
          const isSelected = selectedPlan === plan.id;

          return (
            <div
              key={plan.id}
              onClick={() => setSelectedPlan(plan.id)}
              className={`relative bg-white rounded-2xl p-8 cursor-pointer transition-all ${
                plan.highlighted
                  ? "ring-2 ring-blue-600 shadow-xl scale-[1.02]"
                  : "shadow-md hover:shadow-lg border border-gray-100"
              } ${isSelected && !plan.highlighted ? "ring-2 ring-blue-400" : ""}`}
            >
              {plan.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xs font-bold px-4 py-1 rounded-full">
                  MAIS POPULAR
                </div>
              )}

              {isCurrent && (
                <div className="absolute top-4 right-4 bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full">
                  ATUAL
                </div>
              )}

              <h3 className="text-xl font-bold text-gray-800 mb-2">{plan.name}</h3>
              <div className="mb-6">
                <span className="text-4xl font-bold text-gray-800">R$ {plan.price}</span>
                <span className="text-gray-500">/mes</span>
              </div>

              <ul className="space-y-3 mb-8">
                {(Array.isArray(plan.features) ? plan.features : []).map((f: string, i: number) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                    <svg className="w-4 h-4 text-green-500 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>

              {isCurrent ? (
                <button
                  disabled
                  className="w-full py-3 bg-gray-100 text-gray-400 rounded-lg font-semibold text-sm cursor-not-allowed"
                >
                  Plano atual
                </button>
              ) : isSelected ? (
                <button
                  onClick={async () => {
                    const res = await fetch("/api/subscriptions/create", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ plan_id: plan.id }),
                    });
                    const data = await res.json();
                    if (data.init_point || data.sandbox_init_point) {
                      window.location.href = data.sandbox_init_point || data.init_point;
                    } else {
                      alert("Erro: " + (data.error || "Tente novamente"));
                    }
                  }}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold text-sm hover:shadow-lg transition"
                >
                  Assinar {plan.name}
                </button>
              ) : (
                <button className="w-full py-3 bg-gray-100 text-gray-600 rounded-lg font-semibold text-sm hover:bg-gray-200 transition">
                  Escolher {plan.name}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
