"use client";

import { useState, useEffect } from "react";
import { formatDocument } from "@/lib/format";
import type { Company } from "@/types";

export default function EmpresaPage() {
  const [company, setCompany] = useState<Company | null>(null);
  const [name, setName] = useState("");
  const [document, setDocument] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/company");
        if (!res.ok) return;
        const data: Company = await res.json();
        setCompany(data);
        setName(data.name ?? "");
        setDocument(data.document ?? "");
      } catch {
        // ignora — usuario pode preencher manualmente
      }
    }
    load();
  }, []);

  async function handleSave() {
    setSaving(true);
    setMessage("Salvando...");

    try {
      const res = await fetch("/api/company", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, document }),
      });

      let data: { error?: string; name?: string } = {};
      try {
        data = await res.json();
      } catch {
        setMessage("Erro: resposta invalida do servidor");
        setSaving(false);
        return;
      }

      if (!res.ok) {
        setMessage("Erro ao salvar: " + (data.error || "Tente novamente"));
      } else {
        setMessage("Alteracoes salvas com sucesso!");
        if (company) {
          setCompany({ ...company, name, document });
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao salvar";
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
