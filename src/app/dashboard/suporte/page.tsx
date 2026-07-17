"use client";

import { useState } from "react";
import Link from "next/link";

export default function SuportePage() {
  const [copied, setCopied] = useState(false);
  const email = "suporte@ostrion.com.br";

  const handleCopy = async () => {
    await navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Suporte</h1>
        <p className="text-gray-500 mt-1">Estamos aqui para ajudar</p>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center">
            <svg className="w-7 h-7 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-800">Entre em contato</h2>
            <p className="text-sm text-gray-500">Tire suas duvidas ou envie sugestoes</p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-4">
          <span className="text-base font-semibold text-gray-800">{email}</span>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition bg-white border border-gray-200 text-gray-600 hover:border-blue-300 hover:text-blue-600"
          >
            {copied ? (
              <>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Copiado
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Copiar
              </>
            )}
          </button>
        </div>

        <div className="mt-8 p-4 bg-gray-50 rounded-xl">
          <p className="text-sm text-gray-500">
            Respondemos em ate 24 horas uteis. Para questoes urgentes sobre sua assinatura, acesse a
            pagina de{" "}
            <Link href="/dashboard/planos" className="text-blue-600 hover:underline font-medium">
              Planos
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
