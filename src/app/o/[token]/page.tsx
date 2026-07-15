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

  async function acceptBudget() {
    if (!budget) return;
    const { error } = await supabase
      .from("budgets")
      .update({ status: "accepted", updated_at: new Date().toISOString() })
      .eq("id", budget.id);

    if (!error) setBudget({ ...budget, status: "accepted" });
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
              onClick={acceptBudget}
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
            <a
              href={`https://wa.me/55${budget.client_phone?.replace(/\D/g, "")}?text=Olá! Recebi seu orçamento.`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-3 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              WhatsApp
            </a>
          </div>
        )}

        {/* Footer */}
        <p className="text-center text-sm text-gray-400 mt-8">
          Orcamento enviado via Ostrion — Sistema de Orcamentos Inteligente
        </p>
      </div>
    </div>
  );
}
