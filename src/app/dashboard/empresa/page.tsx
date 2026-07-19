"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import type { Company } from "@/types";

export default function EmpresaPage() {
  const [company, setCompany] = useState<Company | null>(null);
  const [name, setName] = useState("");
  const [document, setDocument] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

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

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("companies")
        .select("*")
        .eq("owner_id", user.id)
        .single();

      if (data) {
        setCompany(data);
        setName(data.name);
        setDocument(data.document ?? "");
      }
    }
    load();
  }, []);

  async function handleSave() {
    console.log("[EMPRESA] handleSave iniciado", { company: !!company, name, document });
    if (!company) {
      console.log("[EMPRESA] company null — abortando");
      return;
    }
    setSaving(true);
    setMessage("Salvando...");

    try {
      const res = await fetch("/api/company", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, document }),
      });
      console.log("[EMPRESA] fetch response", { ok: res.ok, status: res.status });

      const text = await res.text();
      console.log("[EMPRESA] fetch text:", text.slice(0, 500));

      let data: { error?: string; name?: string } = {};
      try {
        data = JSON.parse(text);
      } catch {
        setMessage("Erro: resposta invalida do servidor");
        setSaving(false);
        return;
      }

      if (!res.ok) {
        setMessage("Erro ao salvar: " + (data.error || "Tente novamente"));
      } else {
        setMessage("Alteracoes salvas com sucesso!");
        setCompany({ ...company, name, document });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao salvar";
      console.error("[EMPRESA] erro:", msg);
      setMessage("Erro: " + msg);
    }

    setSaving(false);
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Dados da Empresa</h1>
        <p className="text-gray-500 mt-1">Configure os dados que aparecem nos seus orcamentos</p>
      </div>

      <div className="max-w-2xl">
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Nome da empresa</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-600 focus:outline-none transition"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">CPF/CNPJ</label>
              <input
                type="text"
                value={document}
                onChange={(e) => setDocument(formatDocument(e.target.value))}
                maxLength={18}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-600 focus:outline-none transition"
              />
            </div>

            {message && (
              <p className={`text-sm ${message.includes("Erro") ? "text-red-600" : "text-green-600"}`}>
                {message}
              </p>
            )}

            <div className="pt-4">
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50"
              >
                {saving ? "Salvando..." : "Salvar alteracoes"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
