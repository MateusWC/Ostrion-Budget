"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import BudgetPDFDownload from "@/components/BudgetPDF";
import type { Budget, BudgetItem, Company } from "@/types";

export default function PublicOrcamentoPage() {
  const { token } = useParams<{ token: string }>();
  const [budget, setBudget] = useState<Budget | null>(null);
  const [items, setItems] = useState<BudgetItem[]>([]);
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [acceptCode, setAcceptCode] = useState("");
  const [acceptError, setAcceptError] = useState("");
  const [accepting, setAccepting] = useState(false);

  async function acceptBudget() {
    if (!budget) return;
    if (acceptCode !== budget.acceptance_code) {
      setAcceptError("Codigo de seguranca incorreto.");
      return;
    }
    setAccepting(true);
    setAcceptError("");
    const { error } = await supabase
      .from("budgets")
      .update({ status: "accepted", updated_at: new Date().toISOString() })
      .eq("id", budget.id);

    if (!error) {
      setBudget({ ...budget, status: "accepted" });
      setShowAcceptModal(false);
    } else {
      setAcceptError("Erro ao aceitar. Tente novamente.");
    }
    setAccepting(false);
  }

  useEffect(() => {
    async function load() {
      const { data: b, error } = await supabase
        .from("budgets")
        .select("*")
        .eq("public_token", token)
        .single();

      if (error || !b) { setBudget(null); setLoading(false); return; }

      const { data: it } = await supabase
        .from("budget_items")
        .select("*")
        .eq("budget_id", b.id)
        .order("order_index");

      const { data: co } = await supabase
        .from("companies")
        .select("*")
        .eq("id", b.company_id)
        .single();

      setBudget(b);
      setItems(it || []);
      setCompany(co);
      setLoading(false);
    }
    load();
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!budget) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Orcamento nao encontrado</h2>
          <p className="text-gray-500 text-sm mb-6">
            Este link pode ter expirado ou o orcamento nao existe mais.
          </p>
          <Link
            href="/"
            className="inline-block px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold text-sm"
          >
            Voltar ao inicio
          </Link>
        </div>
      </div>
    );
  }

  if (budget.status === "draft" || budget.status === "rejected") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Orcamento indisponivel</h2>
          <p className="text-gray-500 text-sm">
            Este orcamento ainda nao foi publicado ou ja foi finalizado.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Ostrion
          </Link>
          <span className="text-sm text-gray-500">Orcamento via Ostrion</span>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Status banner */}
        {budget.status === "accepted" && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 flex items-center gap-3">
            <svg className="w-6 h-6 text-green-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="font-semibold text-green-800">Orcamento Aceito</p>
              <p className="text-sm text-green-600">Este orcamento foi aceito. Entraremos em contato para os proximos passos.</p>
            </div>
          </div>
        )}

        {/* Card principal */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
          {/* Cabecalho */}
          <div className="text-center mb-8 pb-8 border-b">
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Orcamento</h1>
            <p className="text-sm text-gray-500">
              Emitido em {new Date(budget.created_at).toLocaleDateString("pt-BR")}
            </p>
          </div>

          {/* Empresa e Cliente */}
          <div className="grid sm:grid-cols-2 gap-4 sm:gap-8 mb-8">
            <div>
              <p className="text-xs text-gray-400 uppercase font-semibold mb-2">Emitido por</p>
              <p className="font-bold text-gray-800 text-lg">{company?.name ?? "Empresa"}</p>
              <p className="text-sm text-gray-500">{company?.document ?? ""}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase font-semibold mb-2">Cliente</p>
              <p className="font-bold text-gray-800 text-lg">{budget.client_name}</p>
              <p className="text-sm text-gray-500">{budget.client_document}</p>
              {budget.client_phone && <p className="text-sm text-gray-500">{budget.client_phone}</p>}
            </div>
          </div>

          {/* Itens */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 sm:p-6 mb-8">
            <h3 className="font-bold text-gray-800 mb-4">Itens do Orcamento</h3>

            {/* Cards - Mobile */}
            <div className="md:hidden space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-100">
                  <div className="flex-1 min-w-0 mr-3">
                    <p className="text-sm font-medium text-gray-800">{item.description}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {item.quantity}x R$ {item.unit_price.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-gray-800 shrink-0">
                    R$ {item.total.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </span>
                </div>
              ))}
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <span className="font-bold text-gray-800">Total</span>
                <span className="text-lg font-bold text-gray-800">
                  R$ {budget.total.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Tabela - Desktop */}
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[500px]">
            <thead>
              <tr className="border-b-2 text-left">
                <th className="pb-3 text-xs font-semibold text-gray-500 uppercase">Descricao</th>
                <th className="pb-3 text-xs font-semibold text-gray-500 uppercase text-right">Qtd</th>
                <th className="pb-3 text-xs font-semibold text-gray-500 uppercase text-right">Valor Unit.</th>
                <th className="pb-3 text-xs font-semibold text-gray-500 uppercase text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 text-gray-800">{item.description}</td>
                  <td className="py-3 text-right text-gray-600">{item.quantity}</td>
                  <td className="py-3 text-right text-gray-600">
                    R$ {item.unit_price.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 text-right font-semibold text-gray-800">
                    R$ {item.total.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2">
                <td colSpan={3} className="py-4 text-right font-bold text-gray-800 text-lg">
                  Total
                </td>
                <td className="py-4 text-right font-bold text-gray-800 text-lg">
                  R$ {budget.total.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </td>
              </tr>
            </tfoot>
          </table>
          </div>
          </div>

          {/* Condicoes */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="font-bold text-gray-800 mb-3">Condicoes</h3>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-400">Validade</p>
                <p className="font-medium text-gray-800">
                  {new Date(budget.valid_until + "T00:00:00").toLocaleDateString("pt-BR")}
                </p>
              </div>
              <div>
                <p className="text-gray-400">Forma de pagamento</p>
                <p className="font-medium text-gray-800">{budget.payment_terms}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Botoes de acao */}
        {budget.status === "sent" && (
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => { setShowAcceptModal(true); setAcceptCode(""); setAcceptError(""); }}
              className="px-8 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition flex items-center justify-center gap-2"
            ><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Aceitar Orcamento
            </button>
            {company && (
              <BudgetPDFDownload
                budget={budget}
                items={items}
                company={company}
                label="Baixar PDF"
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition flex items-center justify-center gap-2"
              />
            )}
          </div>
        )}
      </div>

      {showAcceptModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setShowAcceptModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Aceitar Orcamento</h3>
            <p className="text-sm text-gray-500 mb-4">
              Para aceitar o orcamento, insira o codigo de seguranca de 4 digitos fornecido pelo prestador.
            </p>
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              placeholder="0000"
              value={acceptCode}
              onChange={(e) => { setAcceptCode(e.target.value.replace(/\D/g, "").slice(0, 4)); setAcceptError(""); }}
              onKeyDown={(e) => { if (e.key === "Enter") acceptBudget(); }}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-center text-2xl tracking-widest font-mono focus:border-blue-600 focus:outline-none mb-2"
              autoFocus
            />
            {acceptError && (
              <p className="text-sm text-red-600 mb-3">{acceptError}</p>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => setShowAcceptModal(false)}
                disabled={accepting}
                className="flex-1 py-2.5 border-2 border-gray-200 text-gray-600 rounded-lg font-semibold text-sm hover:bg-gray-50 transition disabled:opacity-40"
              >
                Cancelar
              </button>
              <button
                onClick={acceptBudget}
                disabled={accepting || acceptCode.length !== 4}
                className="flex-1 py-2.5 bg-green-600 text-white rounded-lg font-semibold text-sm hover:bg-green-700 transition disabled:opacity-40 flex items-center justify-center gap-2"
              >
                {accepting ? "Verificando..." : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}

        {/* Footer */}
        <p className="text-center text-sm text-gray-400 mt-8">
          Orcamento enviado via Ostrion — Sistema de Orcamentos Inteligente
        </p>
      </div>
  );
}
