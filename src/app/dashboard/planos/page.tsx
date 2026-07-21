"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { trackEvent } from "@/lib/meta-pixel";
import type { Plan, Subscription } from "@/types";

export default function PlanosPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [emailModal, setEmailModal] = useState<{ planId: string; planName: string } | null>(null);
  const [payerEmail, setPayerEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);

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
        ? supabase.from("subscriptions")
            .select("*")
            .eq("company_id", company.id)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle()
        : Promise.resolve({ data: null }),
    ]);

    // Filtra: so considera se status=active OU (cancelled com periodo ainda valido)
    const rawSub = subResult.data as Subscription | null;
    let activeSub: Subscription | null = null;
    if (rawSub) {
      if (rawSub.status === "active") {
        activeSub = rawSub;
      } else if (rawSub.status === "cancelled" && rawSub.current_period_end) {
        const stillValid = new Date(rawSub.current_period_end).getTime() > Date.now();
        if (stillValid) activeSub = rawSub;
      }
    }

    setPlans(planResult.data || []);
    setSubscription(activeSub);
    setLoading(false);
  }

  useEffect(() => {
    async function init() {
      const params = new URLSearchParams(window.location.search);
      const paymentId = params.get("payment_id") || params.get("collection_id");
      const status = params.get("status") || params.get("collection_status");

      if (paymentId && status === "approved") {
        setConfirming(true);
        try {
          await fetch("/api/subscriptions/confirm", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ payment_id: paymentId }),
          });
        } catch {
          // ignora
        }
        window.history.replaceState({}, "", "/dashboard/planos");
        setConfirming(false);
      }

      await load();
    }
    init();
  }, []);

  if (loading || confirming) {
    return (
      <div className="text-center py-16">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
        {confirming && <p className="text-gray-500 mt-4">Confirmando pagamento...</p>}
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
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 mb-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-blue-100 text-sm">Plano atual</p>
            <p className="text-2xl font-bold">
              {subscription ? (plans.find((p) => p.id === subscription.plan_id)?.name || "Pro") : "Gratuito"}
            </p>
            <p className="text-blue-100 text-sm mt-1">
              {subscription
                ? `R$ ${(subscription ? plans.find((p) => p.id === subscription.plan_id)?.price : 0)?.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}/mes — status: ${subscription.status}`
                : "Ate 15 orcamentos/mes"}
            </p>
          </div>
          <div className="text-right">
            {subscription ? (
              <p className="text-sm text-blue-100">
                {subscription.status === "active" ? (
                  <>Ativa</>
                ) : (
                  <>Cancelada — acesso ate {new Date(subscription.current_period_end as unknown as string).toLocaleDateString("pt-BR")}</>
                )}
                {subscription.status === "active" && subscription.current_period_end && (
                  <> &middot; renova em {new Date(subscription.current_period_end).toLocaleDateString("pt-BR")}</>
                )}
              </p>
            ) : (
              <p className="text-sm text-blue-200">Plano gratuito</p>
            )}
          </div>
        </div>
      </div>

      {/* Cards de planos */}
      <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
        {plans.map((plan) => {
          const isCurrent = subscription?.plan_id === plan.id || (!subscription && plan.name === "Gratuito");
          const isPro = plan.name === "Pro";
          const isFree = plan.name === "Gratuito";

          return (
            <div
              key={plan.id}
              className={`relative bg-white rounded-2xl p-8 transition-all ${
                plan.highlighted
                  ? "ring-2 ring-blue-600 shadow-xl scale-[1.02]"
                  : "shadow-md hover:shadow-lg border border-gray-100"
              }`}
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
                {isPro ? (
                  <>
                    <span className="text-2xl text-gray-400 line-through mr-2">R$ 50</span>
                    <span className="text-4xl font-bold text-gray-800">R$ 30</span>
                  </>
                ) : plan.price > 0 ? (
                  <>
                    <span className="text-4xl font-bold text-gray-800">R$ {plan.price}</span>
                  </>
                ) : (
                  <span className="text-4xl font-bold text-gray-800">Gratis</span>
                )}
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
              ) : (
                <button
                  onClick={() => isFree ? setShowCancelModal(true) : setEmailModal({ planId: plan.id, planName: plan.name })}
                  className={`w-full py-3 rounded-lg font-semibold text-sm transition ${
                    isFree
                      ? "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      : "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-lg"
                  }`}
                >
                  {isFree ? "Mudar para Gratuito" : `Assinar ${plan.name}`}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {emailModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setEmailModal(null)}>
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Assinar {emailModal.planName}</h3>
            <p className="text-sm text-gray-500 mb-4">Informe o email de quem vai efetuar o pagamento:</p>
            <input
              type="email"
              placeholder="email@exemplo.com"
              value={payerEmail}
              onChange={(e) => setPayerEmail(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { document.querySelector<HTMLButtonElement>("#confirm-email-btn")?.click(); } }}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-sm focus:border-blue-600 focus:outline-none mb-4"
              autoFocus
            />
            <div className="flex gap-3">
              <button
                onClick={() => setEmailModal(null)}
                disabled={subscribing}
                className="flex-1 py-2.5 border-2 border-gray-200 text-gray-600 rounded-lg font-semibold text-sm hover:bg-gray-50 transition disabled:opacity-40"
              >
                Cancelar
              </button>
              <button
                id="confirm-email-btn"
                disabled={subscribing}
                onClick={async () => {
                  if (!payerEmail.includes("@")) { alert("Email invalido"); return; }
                  setSubscribing(true);
                  trackEvent("InitiateCheckout", { value: 30, currency: "BRL" });
                  try {
                    const res = await fetch("/api/subscriptions/create", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ plan_id: emailModal.planId, payer_email: payerEmail }),
                    });
                    const data = await res.json();
                    if (data.sandbox_bypass) {
                      window.location.reload();
                    } else if (data.init_point || data.sandbox_init_point) {
                      window.location.href = data.sandbox_init_point || data.init_point;
                    } else {
                      alert("Erro: " + (data.error || "Tente novamente"));
                      setSubscribing(false);
                    }
                  } catch {
                    alert("Erro ao conectar. Tente novamente.");
                    setSubscribing(false);
                  }
                }}
                className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold text-sm hover:shadow-lg transition disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {subscribing && (
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                )}
                {subscribing ? "Redirecionando..." : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showCancelModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setShowCancelModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Cancelar assinatura</h3>
            <p className="text-sm text-gray-500 mb-2">
              Sua assinatura sera cancelada, mas voce <strong className="text-gray-700">continuara com acesso ao plano Pro ate o fim do periodo ja pago</strong>
              {subscription?.current_period_end && (
                <> (ate <strong className="text-gray-700">{new Date(subscription.current_period_end).toLocaleDateString("pt-BR")}</strong>)</>
              )}.
              Apos essa data, seu plano voltara para Gratuito automaticamente.
            </p>
            <p className="text-sm text-gray-500 mb-6">
              Deseja realmente cancelar?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCancelModal(false)}
                disabled={cancelling}
                className="flex-1 py-2.5 border-2 border-gray-200 text-gray-600 rounded-lg font-semibold text-sm hover:bg-gray-50 transition disabled:opacity-40"
              >
                Voltar
              </button>
              <button
                disabled={cancelling}
                onClick={async () => {
                  setCancelling(true);
                  try {
                    const res = await fetch("/api/subscriptions/cancel", { method: "POST" });
                    const data = await res.json();
                    if (data.success || data.sandbox_bypass) {
                      window.location.reload();
                    } else {
                      alert("Erro ao cancelar: " + (data.error || "Tente novamente"));
                      setCancelling(false);
                    }
                  } catch {
                    alert("Erro ao conectar. Tente novamente.");
                    setCancelling(false);
                  }
                }}
                className="flex-1 py-2.5 bg-red-600 text-white rounded-lg font-semibold text-sm hover:bg-red-700 transition disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {cancelling && (
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                )}
                {cancelling ? "Cancelando..." : "Sim, cancelar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
