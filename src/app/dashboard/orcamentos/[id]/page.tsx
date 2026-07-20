"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import BudgetPDFDownload from "@/components/BudgetPDF";
import { getCurrentPlan } from "@/lib/plans";
import { toPng } from "html-to-image";
import type { Budget, BudgetItem, Company } from "@/types";

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    draft: "bg-gray-100 text-gray-700",
    sent: "bg-blue-100 text-blue-700",
    accepted: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
  };
  const labels: Record<string, string> = {
    draft: "Rascunho",
    sent: "Enviado",
    accepted: "Aceito",
    rejected: "Rejeitado",
  };
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[status] || ""}`}>
      {labels[status] || status}
    </span>
  );
}

export default function ViewOrcamentoPage() {
  const { id } = useParams<{ id: string }>();
  const [budget, setBudget] = useState<Budget | null>(null);
  const [items, setItems] = useState<BudgetItem[]>([]);
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [sharingImage, setSharingImage] = useState(false);
  const [isFreePlan, setIsFreePlan] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  async function loadBudget() {
    const { data: b, error } = await supabase
      .from("budgets")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error || !b) { setBudget(null); setLoading(false); return; }

    const { data: it } = await supabase
      .from("budget_items")
      .select("*")
      .eq("budget_id", id)
      .order("order_index");

    const { data: co } = await supabase
      .from("companies")
      .select("*")
      .eq("id", b.company_id)
      .maybeSingle();

    setBudget(b as Budget);
    setItems(it || []);
    setCompany(co as Company | null);

    const plan = await getCurrentPlan(b.company_id);
    setIsFreePlan(plan.isFree);

    setLoading(false);
  }

  async function updateStatus(newStatus: string) {
    const updateData: Record<string, unknown> = { status: newStatus, updated_at: new Date().toISOString() };
    if (newStatus === "sent") {
      updateData.acceptance_code = String(Math.floor(1000 + Math.random() * 9000));
    }
    const { error } = await supabase
      .from("budgets")
      .update(updateData)
      .eq("id", id);

    if (!error) loadBudget();
  }

  async function handleExportImage() {
    if (!contentRef.current || !budget) return;
    setSharingImage(true);
    try {
      const dataUrl = await toPng(contentRef.current, {
        quality: 0.95,
        pixelRatio: 2,
        backgroundColor: "#f9fafb",
      });
      const link = document.createElement("a");
      link.download = `orcamento-${budget.client_name?.replace(/\s+/g, "-").toLowerCase() || "cliente"}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Erro ao exportar imagem:", err);
    } finally {
      setSharingImage(false);
    }
  }

  useEffect(() => { loadBudget(); }, [id]);

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-gray-400 text-sm mt-4">Carregando...</p>
      </div>
    );
  }

  if (!budget) {
    return (
      <div className="text-center py-16">
        <h2 className="text-xl font-bold text-gray-800 mb-2">Orcamento nao encontrado</h2>
        <Link href="/dashboard/orcamentos" className="text-blue-600 hover:underline">
          Voltar para orcamentos
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0">
      <div className="flex flex-wrap items-center justify-between mb-6 gap-2">
        <div>
          <Link href="/dashboard/orcamentos" className="text-sm text-blue-600 hover:underline mb-2 inline-block">
            &larr; Voltar para orcamentos
          </Link>
          <h1 className="text-2xl font-bold text-gray-800">Orcamento #{budget.id.split("-").pop()}</h1>
        </div>
        <StatusBadge status={budget.status} />
      </div>

      <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
        <div ref={contentRef} className="lg:col-span-2 min-w-0 space-y-4 sm:space-y-6 relative">
          {isFreePlan && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
              <span className="text-gray-300 text-7xl sm:text-9xl font-black opacity-20 -rotate-12 select-none">
                OSTRION
              </span>
            </div>
          )}
          {/* Dados da empresa e cliente */}
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6">
            <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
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
          </div>

          {/* Itens */}
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Itens do Orcamento</h2>

            {/* Cards - Mobile */}
            <div className="md:hidden space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1 min-w-0 mr-3">
                    <p className="text-sm font-medium text-gray-800 truncate">{item.description}</p>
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
            <div className="hidden md:block">
            <div className="overflow-x-auto">
            <table className="w-full min-w-[500px]">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 text-xs font-semibold text-gray-500 uppercase">Item</th>
                  <th className="pb-3 text-xs font-semibold text-gray-500 uppercase text-right">Qtd</th>
                  <th className="pb-3 text-xs font-semibold text-gray-500 uppercase text-right">Valor Unit.</th>
                  <th className="pb-3 text-xs font-semibold text-gray-500 uppercase text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 text-gray-800 max-w-xs break-words">{item.description}</td>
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
          </div>

          {/* Condicoes */}
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Condicoes</h2>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-400">Validade</p>
                <p className="font-medium text-gray-800">
                  {new Date(budget.valid_until + "T00:00:00").toLocaleDateString("pt-BR")}
                </p>
              </div>
              <div>
                <p className="text-gray-400">Pagamento</p>
                <p className="font-medium text-gray-800 break-words">{budget.payment_terms}</p>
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
                <span className="text-gray-500 shrink-0">Status</span>
                <StatusBadge status={budget.status} />
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-gray-500 shrink-0">Criado em</span>
                <span className="text-gray-700 text-right">
                  {new Date(budget.created_at).toLocaleDateString("pt-BR")}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-gray-500 shrink-0">Valido ate</span>
                <span className="text-gray-700 text-right">
                  {new Date(budget.valid_until + "T00:00:00").toLocaleDateString("pt-BR")}
                </span>
              </div>
              <div className="border-t pt-3 flex justify-between gap-2">
                <span className="text-gray-500 font-semibold shrink-0">Total</span>
                <span className="text-xl font-bold text-gray-800">
                  R$ {budget.total.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          {budget.status === "draft" && (
            <>
              <Link href={`/dashboard/orcamentos/novo?edit=${budget.id}`} className="block w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition text-center">
                Editar Orcamento
              </Link>
              <button
                onClick={() => updateStatus("sent")}
                className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition"
              >
                Marcar como Enviado
              </button>
            </>
          )}

          {budget.status === "sent" && (
            <>
              <button
                onClick={() => updateStatus("accepted")}
                className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition"
              >
                Marcar como Aceito
              </button>
              <button
                onClick={() => updateStatus("rejected")}
                className="w-full py-3 bg-red-100 text-red-700 rounded-lg font-semibold hover:bg-red-200 transition"
              >
                Rejeitar Orcamento
              </button>
            </>
          )}

          {company && (
            <BudgetPDFDownload
              budget={budget}
              items={items}
              company={company}
              isFreePlan={isFreePlan}
              label="Download PDF"
              className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
            />
          )}

          {budget.status === "sent" && budget.public_token && (
            <button
              onClick={handleExportImage}
              disabled={sharingImage}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {sharingImage ? "Gerando..." : "Download Imagem"}
            </button>
          )}

          {budget.status === "sent" && (
            <>
            <div className="bg-blue-50 rounded-xl p-3 sm:p-4 text-sm">
              <p className="font-semibold text-blue-800 mb-2">Link publico</p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={`${typeof window !== "undefined" ? window.location.origin : ""}/o/${budget.public_token}`}
                  className="w-full min-w-0 px-3 py-2 bg-white border border-blue-200 rounded-lg text-xs text-gray-600"
                />
                <button
                  onClick={() => {
                    const url = `${window.location.origin}/o/${budget.public_token}`;
                    navigator.clipboard.writeText(url).then(() => {
                      const btn = document.activeElement as HTMLButtonElement;
                      if (btn) {
                        btn.textContent = "Copiado!";
                        setTimeout(() => { btn.textContent = "Copiar"; }, 2000);
                      }
                    });
                  }}
                  className="px-3 py-2 bg-blue-600 text-white text-xs rounded-lg font-medium hover:bg-blue-700 transition whitespace-nowrap"
                >
                  Copiar
                </button>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-sm flex items-center justify-between">
              <span className="text-green-800 font-medium">Codigo de Seguranca</span>
              <span className="text-lg font-mono font-bold text-green-700 tracking-widest">
                {budget.acceptance_code || "----"}
              </span>
            </div>

            <a
              href={`https://wa.me/?text=${encodeURIComponent(`Confira esse orcamento: ${typeof window !== "undefined" ? window.location.origin : ""}/o/${budget.public_token}\n\nCodigo de seguranca para Aceitar: ${budget.acceptance_code || "----"}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 bg-[#25D366] text-white rounded-lg font-semibold hover:bg-[#1ebe57] transition flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              Enviar Link
            </a>
            </>
          )}

          <Link
            href={`/o/${budget.public_token}`}
            target="_blank"
            className="block w-full py-3 border-2 border-gray-200 text-gray-600 rounded-lg font-semibold text-center hover:border-gray-300 transition"
          >
            Visualizar como cliente
          </Link>
        </div>
      </div>
    </div>
  );
}
