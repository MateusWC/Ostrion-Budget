"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { getCurrentPlan } from "@/lib/plans";
import type { Client } from "@/types";

const emptyForm = { name: "", document: "", phone: "", email: "" };

export default function ClientesPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [companyId, setCompanyId] = useState("");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [isFreePlan, setIsFreePlan] = useState(false);

  async function loadClients() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: company } = await supabase
      .from("companies")
      .select("id")
      .eq("owner_id", user.id)
      .maybeSingle();

    if (!company) { setLoading(false); return; }
    setCompanyId(company.id);

    const [plan, { data }] = await Promise.all([
      getCurrentPlan(company.id),
      supabase
        .from("clients")
        .select("*")
        .eq("company_id", company.id)
        .order("name"),
    ]);

    setIsFreePlan(plan.isFree);
    setClients(data || []);
    setLoading(false);
  }

  useEffect(() => { loadClients(); }, []);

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

  function openCreateModal() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowModal(true);
  }

  function openEditModal(client: Client) {
    setEditingId(client.id);
    setForm({
      name: client.name,
      document: client.document || "",
      phone: client.phone || "",
      email: client.email || "",
    });
    setError("");
    setShowModal(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      if (editingId) {
        const { error } = await supabase
          .from("clients")
          .update({ ...form, updated_at: new Date().toISOString() })
          .eq("id", editingId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("clients")
          .insert({ ...form, company_id: companyId });

        if (error) throw error;
      }

      setShowModal(false);
      setForm(emptyForm);
      setEditingId(null);
      loadClients();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao salvar cliente.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Tem certeza que deseja excluir este cliente?")) return;

    const { error } = await supabase.from("clients").delete().eq("id", id);
    if (error) {
      alert("Nao foi possivel excluir. O cliente pode estar vinculado a orcamentos existentes.");
      return;
    }
    loadClients();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Clientes</h1>
          <p className="text-gray-500 mt-1">{clients.length} clientes cadastrados</p>
        </div>
        {isFreePlan ? (
          <Link
            href="/dashboard/planos"
            className="px-5 py-2.5 bg-gray-400 text-white rounded-lg font-semibold flex items-center gap-2"
            title="Disponivel nos planos pagos"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            Fazer Upgrade
          </Link>
        ) : (
          <button
            onClick={openCreateModal}
            className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Novo Cliente
          </button>
        )}
      </div>

      {isFreePlan && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm">
          <p className="font-semibold text-amber-800 mb-1">Plano Gratuito</p>
          <p className="text-amber-700">
            O cadastro de clientes esta disponivel a partir do plano Professional. No Gratuito, voce pode preencher os dados do cliente manualmente em cada orcamento.
          </p>
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      ) : clients.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <p className="text-gray-500 text-lg mb-2">Nenhum cliente cadastrado</p>
          <p className="text-gray-400 text-sm">Cadastre seu primeiro cliente para comecar a criar orcamentos</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {clients.map((client) => (
            <div key={client.id} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition group relative">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold shrink-0">
                  {client.name[0]}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-gray-800 truncate">{client.name}</p>
                  <p className="text-xs text-gray-500">{client.document}</p>
                </div>
              </div>
              <div className="text-sm text-gray-500 space-y-1 mb-3">
                {client.phone && <p>{client.phone}</p>}
                {client.email && <p className="truncate">{client.email}</p>}
              </div>
              <div className="flex gap-2 pt-3 border-t border-gray-100">
                <button
                  onClick={() => openEditModal(client)}
                  className="flex-1 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition"
                >
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(client.id)}
                  className="flex-1 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50 rounded-lg transition"
                >
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Novo/Editar Cliente */}
      {showModal && (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-bold text-gray-800 mb-4">
              {editingId ? "Editar Cliente" : "Novo Cliente"}
            </h2>

            {error && (
              <div className="mb-3 p-2.5 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-xs text-red-600">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="text"
                placeholder="Nome"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-600 focus:outline-none"
              />
              <input
                type="text"
                placeholder="CPF/CNPJ"
                value={form.document}
                onChange={(e) => setForm({ ...form, document: formatDocument(e.target.value) })}
                maxLength={18}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-600 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Telefone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: formatPhone(e.target.value) })}
                maxLength={15}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-600 focus:outline-none"
              />
              <input
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-600 focus:outline-none"
              />
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-lg font-medium text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium text-sm disabled:opacity-50"
                >
                  {saving ? "Salvando..." : "Salvar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
