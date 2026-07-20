"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import type { Budget } from "@/types";

const PAGE_SIZE = 10;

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
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${styles[status] || ""}`}>
      {labels[status] || status}
    </span>
  );
}

export default function OrcamentosPage() {
  const [filter, setFilter] = useState<string>("todos");
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  useEffect(() => {
    async function load() {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }

      const { data: company } = await supabase
        .from("companies")
        .select("id")
        .eq("owner_id", user.id)
        .maybeSingle();

      if (!company) { setLoading(false); return; }

      let query = supabase
        .from("budgets")
        .select("*", { count: "exact" })
        .eq("company_id", company.id);

      if (filter !== "todos") {
        query = query.eq("status", filter);
      }

      const from = (page - 1) * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      const { data, count, error } = await query
        .order("created_at", { ascending: false })
        .range(from, to);

      if (error) {
        console.error("Erro ao carregar orcamentos:", error);
      }

      setBudgets(data || []);
      setTotalCount(count || 0);
      setLoading(false);
    }
    load();
  }, [filter, page]);

  useEffect(() => {
    setPage(1);
  }, [filter]);

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const pages: (number | "ellipsis")[] = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== "ellipsis") {
        pages.push("ellipsis");
      }
    }

    return (
      <div className="flex items-center justify-between mt-6">
        <p className="text-sm text-gray-500">
          Mostrando {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, totalCount)} de {totalCount}
        </p>
        <div className="flex gap-1">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-2 rounded-lg text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            Anterior
          </button>
          {pages.map((p, i) =>
            p === "ellipsis" ? (
              <span key={`e${i}`} className="px-2 py-2 text-gray-400 text-sm">...</span>
            ) : (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                  page === p
                    ? "bg-blue-600 text-white"
                    : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                {p}
              </button>
            )
          )}
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-3 py-2 rounded-lg text-sm font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            Proximo
          </button>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Orcamentos</h1>
          <p className="text-gray-500 mt-1">Gerencie todos os seus orcamentos</p>
        </div>
        <Link
          href="/dashboard/orcamentos/novo"
          className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Novo Orcamento
        </Link>
      </div>

      {/* Filtros */}
      <div className="flex gap-2 mb-6 flex-wrap overflow-x-auto pb-1">
        {["todos", "draft", "sent", "accepted", "rejected"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition ${
              filter === f
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:border-gray-300"
            }`}
          >
            {f === "todos" ? "Todos" : f === "draft" ? "Rascunhos" : f === "sent" ? "Enviados" : f === "accepted" ? "Aceitos" : "Rejeitados"}
          </button>
        ))}
      </div>

      {/* Conteudo */}
      {loading ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-gray-400 text-sm mt-4">Carregando...</p>
        </div>
      ) : budgets.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-gray-500 text-lg mb-2">Nenhum orcamento encontrado</p>
          <p className="text-gray-400 text-sm mb-4">
            {filter === "todos" ? "Comece criando seu primeiro orcamento" : `Nenhum orcamento com status "${filter}"`}
          </p>
          <Link
            href="/dashboard/orcamentos/novo"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Criar Orcamento
          </Link>
        </div>
      ) : (
        <>
          {/* Cards - Mobile */}
          <div className="md:hidden space-y-3">
            {budgets.map((budget) => (
              <Link
                key={budget.id}
                href={`/dashboard/orcamentos/${budget.id}`}
                className="block bg-white rounded-xl shadow-md p-4 hover:shadow-lg transition"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="font-semibold text-gray-800 truncate pr-2">{budget.client_name}</p>
                  <StatusBadge status={budget.status} />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">
                    {new Date(budget.created_at).toLocaleDateString("pt-BR")}
                  </span>
                  <span className="font-bold text-gray-800">
                    R$ {budget.total.toLocaleString("pt-BR")}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Tabela - Desktop */}
          <div className="hidden md:block bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Cliente</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Total</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Data</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Acoes</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {budgets.map((budget) => (
                <tr key={budget.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-800">{budget.client_name}</p>
                    <p className="text-xs text-gray-500">{budget.client_document}</p>
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={budget.status} />
                  </td>
                  <td className="px-6 py-4 text-right font-semibold text-gray-800">
                    R$ {budget.total.toLocaleString("pt-BR")}
                  </td>
                  <td className="px-6 py-4 text-right text-sm text-gray-500">
                    {new Date(budget.created_at).toLocaleDateString("pt-BR")}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      href={`/dashboard/orcamentos/${budget.id}`}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      Ver detalhes
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          </div>

          {renderPagination()}
        </>
      )}
    </div>
  );
}
