"use client";

import { useState } from "react";
import Link from "next/link";
import { mockClients } from "@/lib/mock-data";

interface FormItem {
  description: string;
  quantity: number;
  unit_price: number;
}

const initialItem: FormItem = { description: "", quantity: 1, unit_price: 0 };

export default function NovoOrcamentoPage() {
  const [clientId, setClientId] = useState("");
  const [items, setItems] = useState<FormItem[]>([{ ...initialItem }]);
  const [validUntil, setValidUntil] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("");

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

  const selectedClient = mockClients.find((c) => c.id === clientId);

  return (
    <div>
      <div className="mb-6">
        <Link href="/dashboard/orcamentos" className="text-sm text-blue-600 hover:underline mb-2 inline-block">
          &larr; Voltar para orcamentos
        </Link>
        <h1 className="text-2xl font-bold text-gray-800">Novo Orcamento</h1>
        <p className="text-gray-500 mt-1">Preencha os dados do orcamento</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Coluna principal */}
        <div className="lg:col-span-2 space-y-6">
          {/* Dados do cliente */}
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Cliente</h2>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Selecione o cliente</label>
              <select
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-600 focus:outline-none transition"
              >
                <option value="">Selecione um cliente...</option>
                {mockClients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} - {c.document}
                  </option>
                ))}
              </select>
            </div>
            {selectedClient && (
              <div className="mt-3 p-3 bg-blue-50 rounded-lg text-sm text-gray-600">
                <p><strong>Documento:</strong> {selectedClient.document}</p>
                <p><strong>Telefone:</strong> {selectedClient.phone}</p>
                <p><strong>Email:</strong> {selectedClient.email}</p>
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
        <div className="space-y-4">
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6">
            <h3 className="font-bold text-gray-800 mb-4">Resumo</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Cliente</span>
                <span className="font-medium text-gray-700">
                  {selectedClient ? selectedClient.name.split(" ")[0] : "--"}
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

          <button
            type="button"
            className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition"
          >
            Salvar como Rascunho
          </button>

          <button
            type="button"
            className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition"
          >
            Salvar e Enviar
          </button>

          <Link
            href="/dashboard/orcamentos"
            className="block w-full py-3 border-2 border-gray-200 text-gray-600 rounded-lg font-semibold text-center hover:border-gray-300 transition"
          >
            Cancelar
          </Link>
        </div>
      </div>
    </div>
  );
}
