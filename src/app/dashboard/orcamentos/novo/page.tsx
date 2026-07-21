"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { getCurrentPlan, getMonthlyBudgetCount } from "@/lib/plans";
import { trackEvent } from "@/lib/meta-pixel";
import type { Client } from "@/types";

interface FormItem {
  description: string;
  quantity: number;
  unit_price: number;
}

const initialItem: FormItem = { description: "", quantity: 1, unit_price: 0 };

export default function NovoOrcamentoPage() {
  return (
    <Suspense
      fallback={
        <div className="text-center py-16">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      }
    >
      <NovoOrcamentoContent />
    </Suspense>
  );
}

function NovoOrcamentoContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");

  const [clients, setClients] = useState<Client[]>([]);
  const [clientMode, setClientMode] = useState<"select" | "manual">("select");
  const [clientId, setClientId] = useState("");
  const [manualClient, setManualClient] = useState({ name: "", document: "", phone: "" });
  const [items, setItems] = useState<FormItem[]>([{ ...initialItem }]);
  const [validUntil, setValidUntil] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("A Combinar");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [isFreePlan, setIsFreePlan] = useState(false);
  const [monthlyCount, setMonthlyCount] = useState(0);
  const [showLimitModal, setShowLimitModal] = useState(false);

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }

      const { data: company } = await supabase
        .from("companies")
        .select("id")
        .eq("owner_id", user.id)
        .maybeSingle();

      if (!company) { setLoading(false); return; }
      setCompanyId(company.id);

      const [clientData, plan, count] = await Promise.all([
        supabase
          .from("clients")
          .select("*")
          .eq("company_id", company.id)
          .order("name"),
        getCurrentPlan(company.id),
        getMonthlyBudgetCount(company.id),
      ]);

      setClients(clientData.data || []);
      setMonthlyCount(count);

      if (plan.isFree) {
        setIsFreePlan(true);
        setClientMode("manual");
      }

      // Modo edicao: carregar orcamento existente
      if (editId) {
        const { data: budget } = await supabase
          .from("budgets")
          .select("*")
          .eq("id", editId)
          .single();

        if (budget) {
          if (budget.client_id) {
            setClientMode("select");
            setClientId(budget.client_id);
          } else {
            setClientMode("manual");
            setManualClient({
              name: budget.client_name || "",
              document: budget.client_document || "",
              phone: budget.client_phone || "",
            });
          }
          setValidUntil(budget.valid_until || "");
          setPaymentTerms(budget.payment_terms || "A Combinar");

          const { data: budgetItems } = await supabase
            .from("budget_items")
            .select("*")
            .eq("budget_id", editId)
            .order("order_index");

          if (budgetItems && budgetItems.length > 0) {
            setItems(
              budgetItems.map((i) => ({
                description: i.description,
                quantity: i.quantity,
                unit_price: i.unit_price,
              }))
            );
          }
        }
      }

      setLoading(false);
    }
    load();
  }, [editId]);

  const addItem = () => {
    setItems([...items, { ...initialItem }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const updateItem = (index: number, field: keyof FormItem, value: string | number) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
  };

  const total = items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);

  const selectedClient = clients.find((c) => c.id === clientId);

  function formatPhone(value: string): string {
    const nums = value.replace(/\D/g, "").slice(0, 11);
    if (nums.length <= 2) return nums;
    if (nums.length <= 7) return `(${nums.slice(0, 2)}) ${nums.slice(2)}`;
    return `(${nums.slice(0, 2)}) ${nums.slice(2, 7)}-${nums.slice(7)}`;
  }

  function formatDocument(value: string): string {
    const nums = value.replace(/\D/g, "");
    const isCpf = nums.length <= 11;
    if (isCpf) {
      const c = nums.slice(0, 11);
      if (c.length <= 3) return c;
      if (c.length <= 6) return `${c.slice(0, 3)}.${c.slice(3)}`;
      if (c.length <= 9) return `${c.slice(0, 3)}.${c.slice(3, 6)}.${c.slice(6)}`;
      return `${c.slice(0, 3)}.${c.slice(3, 6)}.${c.slice(6, 9)}-${c.slice(9)}`;
    }
    const c = nums.slice(0, 14);
    if (c.length <= 2) return c;
    if (c.length <= 5) return `${c.slice(0, 2)}.${c.slice(2)}`;
    if (c.length <= 8) return `${c.slice(0, 2)}.${c.slice(2, 5)}.${c.slice(5)}`;
    if (c.length <= 12) return `${c.slice(0, 2)}.${c.slice(2, 5)}.${c.slice(5, 8)}/${c.slice(8)}`;
    return `${c.slice(0, 2)}.${c.slice(2, 5)}.${c.slice(5, 8)}/${c.slice(8, 12)}-${c.slice(12)}`;
  }

  function validateDocument(doc: string): string | null {
    const nums = doc.replace(/\D/g, "");
    if (!nums) return null;
    if (nums.length !== 11 && nums.length !== 14) {
      return "CPF deve ter 11 digitos e CNPJ 14 digitos.";
    }
    return null;
  }

  async function handleSave(status: "draft" | "sent") {
    setError("");

    if (isFreePlan && monthlyCount >= 15 && !editId) {
      setShowLimitModal(true);
      return;
    }

    const clientName = clientMode === "manual" ? manualClient.name : selectedClient?.name;
    const clientDoc = clientMode === "manual" ? (manualClient.document || null) : (selectedClient?.document || null);
    const clientPhone = clientMode === "manual" ? (manualClient.phone || null) : (selectedClient?.phone || null);

    if (!clientName?.trim()) {
      setError("Informe o nome do cliente.");
      return;
    }

    const docError = validateDocument(clientMode === "manual" ? manualClient.document : (selectedClient?.document || ""));
    if (docError) {
      setError(docError);
      return;
    }

    if (items.some((i) => !i.description.trim())) {
      setError("Preencha a descricao de todos os itens.");
      return;
    }

    setSaving(true);

    try {
      const budgetPayload: Record<string, unknown> = {
        company_id: companyId,
        client_id: clientMode === "manual" ? null : clientId,
        client_name: clientName || "",
        client_document: clientDoc || null,
        client_phone: clientPhone || null,
        status,
        total,
        valid_until: validUntil || null,
        payment_terms: paymentTerms || "A Combinar",
      };

      if (status === "sent") {
        budgetPayload.public_token = crypto.randomUUID();
        budgetPayload.acceptance_code = String(Math.floor(1000 + Math.random() * 9000));
      }

      let budgetId = editId;

      if (editId) {
        const { error: updateError } = await supabase
          .from("budgets")
          .update({ ...budgetPayload, updated_at: new Date().toISOString() })
          .eq("id", editId);

        if (updateError) throw updateError;

        // Substituir itens
        await supabase.from("budget_items").delete().eq("budget_id", editId);
      } else {
        const { data: { user } } = await supabase.auth.getUser();
        const { data: newBudget, error: insertError } = await supabase
          .from("budgets")
          .insert({ ...budgetPayload, created_by: user?.id })
          .select()
          .single();

        if (insertError) throw insertError;
        budgetId = newBudget.id;

        trackEvent("Lead", { content_name: clientName || "orcamento" });
      }

      if (budgetId) {
        const itemsPayload = items.map((item, index) => ({
          budget_id: budgetId,
          description: item.description,
          quantity: item.quantity,
          unit_price: item.unit_price,
          total: item.quantity * item.unit_price,
          order_index: index,
        }));

        const { error: itemsError } = await supabase.from("budget_items").insert(itemsPayload);
        if (itemsError) throw itemsError;
      }

      router.push(`/dashboard/orcamentos/${budgetId}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao salvar orcamento.");
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <Link href="/dashboard/orcamentos" className="text-sm text-blue-600 hover:underline mb-2 inline-block">
          &larr; Voltar para orcamentos
        </Link>
        <h1 className="text-2xl font-bold text-gray-800">{editId ? "Editar Orcamento" : "Novo Orcamento"}</h1>
        <p className="text-gray-500 mt-1">Preencha os dados do orcamento</p>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Coluna principal */}
        <div className="lg:col-span-2 min-w-0 space-y-6">
          {/* Dados do cliente */}
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-800">Cliente</h2>
              <div className="flex bg-gray-100 rounded-lg p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => { if (!isFreePlan) setClientMode("select"); }}
                  disabled={isFreePlan}
                  className={`px-3 py-1.5 rounded-md font-medium transition ${isFreePlan ? "text-gray-400 cursor-not-allowed" : clientMode === "select" ? "bg-white shadow text-gray-800" : "text-gray-500"}`}
                  title={isFreePlan ? "Disponivel nos planos pagos" : "Cliente salvo"}
                >
                  Salvo
                </button>
                <button
                  type="button"
                  onClick={() => setClientMode("manual")}
                  className={`px-3 py-1.5 rounded-md font-medium transition ${clientMode === "manual" ? "bg-white shadow text-gray-800" : "text-gray-500"}`}
                >
                  Manual
                </button>
              </div>
            </div>

            {clientMode === "select" ? (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Selecione o cliente</label>
                  <select
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-600 focus:outline-none transition"
                  >
                    <option value="">Selecione um cliente...</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} {c.document ? `- ${c.document}` : ""}
                      </option>
                    ))}
                  </select>
                </div>
                {selectedClient && (
                  <div className="mt-3 p-3 bg-blue-50 rounded-lg text-sm text-gray-600">
                    {selectedClient.document && <p><strong>Documento:</strong> {selectedClient.document}</p>}
                    {selectedClient.phone && <p><strong>Telefone:</strong> {selectedClient.phone}</p>}
                    {selectedClient.email && <p><strong>Email:</strong> {selectedClient.email}</p>}
                  </div>
                )}
                {clients.length === 0 && (
                  <Link href="/dashboard/clientes" className="inline-block mt-2 text-sm text-blue-600 hover:underline">
                    Cadastrar cliente
                  </Link>
                )}
              </>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Nome do cliente</label>
                  <input
                    type="text"
                    placeholder="Nome do cliente"
                    value={manualClient.name}
                    onChange={(e) => setManualClient({ ...manualClient, name: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-600 focus:outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">CPF/CNPJ (opcional)</label>
                  <input
                    type="text"
                    placeholder="000.000.000-00 ou 00.000.000/0000-00"
                    value={manualClient.document}
                    onChange={(e) => setManualClient({ ...manualClient, document: formatDocument(e.target.value) })}
                    maxLength={18}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-600 focus:outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Telefone (opcional)</label>
                  <input
                    type="text"
                    placeholder="(11) 98765-4321"
                    value={manualClient.phone}
                    onChange={(e) => setManualClient({ ...manualClient, phone: formatPhone(e.target.value) })}
                    maxLength={15}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-600 focus:outline-none transition"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Itens do orcamento */}
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-800">Itens do Orcamento</h2>
              <button
                type="button"
                onClick={addItem}
                className="px-3 py-1.5 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition font-medium flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Adicionar item
              </button>
            </div>

            <div className="space-y-3">
              {items.map((item, index) => (
                <div key={index} className="flex flex-wrap gap-2 items-center p-3 border border-gray-200 rounded-lg">
                  <div className="w-full sm:flex-1 sm:min-w-[200px]">
                    <input
                      type="text"
                      placeholder="Descricao do item"
                      value={item.description}
                      onChange={(e) => updateItem(index, "description", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="w-16 sm:w-20">
                      <input
                        type="number"
                        min="1"
                        placeholder="Qtd"
                        value={item.quantity || ""}
                        onChange={(e) => updateItem(index, "quantity", Number(e.target.value))}
                        className="w-full px-1 sm:px-2 py-2 border border-gray-200 rounded-lg text-sm text-center focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                    <div className="w-24 sm:w-28">
                      <div className="relative">
                        <span className="absolute left-1.5 sm:left-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">R$</span>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0,00"
                          value={item.unit_price || ""}
                          onChange={(e) => updateItem(index, "unit_price", Number(e.target.value))}
                          className="w-full pl-7 sm:pl-8 pr-1 sm:pr-2 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="text-right text-xs sm:text-sm font-semibold text-gray-600 min-w-[60px] sm:min-w-[70px]">
                      R$ {(item.quantity * item.unit_price).toLocaleString("pt-BR")}
                    </div>
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="p-2 text-red-400 hover:text-red-600 transition shrink-0"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 text-right">
              <p className="text-sm text-gray-500">Subtotal</p>
              <p className="text-2xl font-bold text-gray-800">
                R$ {total.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          {/* Condicoes */}
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Condicoes</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Valido ate</label>
                <input
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-600 focus:outline-none transition"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Condicoes de pagamento</label>
                <input
                  type="text"
                  placeholder="Ex: 50% na contratacao, 50% na entrega"
                  value={paymentTerms}
                  onChange={(e) => setPaymentTerms(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-600 focus:outline-none transition"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar de acoes */}
        <div className="min-w-0 space-y-4">
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6">
            <h3 className="font-bold text-gray-800 mb-4">Resumo</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-gray-500 shrink-0">Cliente</span>
                <span className="font-medium text-gray-700 truncate">
                  {clientMode === "manual"
                    ? (manualClient.name || "--")
                    : (selectedClient ? selectedClient.name.split(" ")[0] : "--")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Itens</span>
                <span className="font-medium text-gray-700">{items.length}</span>
              </div>
              <div className="border-t pt-3 flex justify-between">
                <span className="text-gray-500 font-semibold">Total</span>
                <span className="text-xl font-bold text-gray-800">
                  R$ {total.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          {isFreePlan && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm">
              <p className="font-semibold text-amber-800 mb-1">Plano Gratuito</p>
              <p className="text-amber-700">
                {monthlyCount}/15 orcamentos este mes
              </p>
              <Link
                href="/dashboard/planos"
                className="inline-block mt-2 text-amber-700 font-medium underline hover:text-amber-900"
              >
                Fazer upgrade
              </Link>
            </div>
          )}

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("draft")}
            className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50"
          >
            {saving ? "Salvando..." : "Salvar como Rascunho"}
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("sent")}
            className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition disabled:opacity-50"
          >
            {saving ? "Salvando..." : "Salvar e Enviar"}
          </button>

          <Link
            href="/dashboard/orcamentos"
            className="block w-full py-3 border-2 border-gray-200 text-gray-600 rounded-lg font-semibold text-center hover:border-gray-300 transition"
          >
            Cancelar
          </Link>
        </div>
      </div>

      {showLimitModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setShowLimitModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm text-center" onClick={(e) => e.stopPropagation()}>
            <div className="w-14 h-14 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Limite Atingido</h3>
            <p className="text-sm text-gray-500 mb-6">
              Voce atingiu o limite de <strong>15 orcamentos este mes</strong> no plano Gratuito. 
              Faca upgrade para o plano Pro e crie orcamentos ilimitados.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLimitModal(false)}
                className="flex-1 py-2.5 border-2 border-gray-200 text-gray-600 rounded-lg font-semibold text-sm hover:bg-gray-50 transition"
              >
                Fechar
              </button>
              <Link
                href="/dashboard/planos"
                className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold text-sm hover:shadow-lg transition text-center"
              >
                Fazer Upgrade
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
