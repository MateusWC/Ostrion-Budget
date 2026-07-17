import Link from "next/link";

export default function SuportePage() {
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

        <a
          href="mailto:suporte@ostrion.com.br"
          className="inline-flex items-center gap-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold text-base hover:shadow-lg transition"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          suporte@ostrion.com.br
        </a>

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
