import Link from "next/link";
import OstrionIcon from "@/components/OstrionIcon";

export default function LegalPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <header className="container mx-auto px-4 py-3">
        <nav className="flex items-center justify-between">
          <Link href="/" className="text-blue-600">
            <OstrionIcon className="w-16 h-16" />
          </Link>
          <Link href="/" className="text-gray-600 hover:text-blue-600 transition text-sm">
            &larr; Voltar
          </Link>
        </nav>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-3xl">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Politicas Legais</h1>

        {/* Privacidade */}
        <section className="mb-12">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            Privacidade
          </h2>
          <div className="bg-white rounded-xl shadow-md p-6 space-y-4 text-gray-600 text-sm leading-relaxed">
            <p>
              A Ostrion trata a privacidade dos seus dados com seriedade. Coletamos apenas
              as informacoes necessarias para o funcionamento da plataforma.
            </p>
            <h3 className="font-semibold text-gray-800">Dados que coletamos</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Nome da empresa e CPF/CNPJ (fornecido por voce)</li>
              <li>Nome, documento, telefone e email dos seus clientes (inseridos por voce nos orcamentos)</li>
              <li>Email de login (via autenticacao Supabase)</li>
              <li>Dados de assinatura (gerenciados pelo Mercado Pago, nao armazenamos dados de cartao)</li>
            </ul>
            <h3 className="font-semibold text-gray-800">Uso dos dados</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Os dados dos seus clientes sao usados exclusivamente para gerar orcamentos e PDFs</li>
              <li>Seus dados de empresa aparecem no cabecalho dos orcamentos enviados</li>
              <li>Nao compartilhamos, vendemos ou divulgamos seus dados a terceiros</li>
              <li>Voce pode solicitar a exclusao total dos seus dados a qualquer momento pelo email de suporte</li>
            </ul>
            <h3 className="font-semibold text-gray-800">Armazenamento</h3>
            <p>
              Seus dados sao armazenados em servidores seguros do Supabase com criptografia em repouso
              e em transito (TLS/SSL). O acesso e protegido por autenticacao e politicas de
              Row Level Security (RLS).
            </p>
          </div>
        </section>

        {/* Termos de Uso */}
        <section className="mb-12">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Termos de Uso
          </h2>
          <div className="bg-white rounded-xl shadow-md p-6 space-y-4 text-gray-600 text-sm leading-relaxed">
            <h3 className="font-semibold text-gray-800">1. Servico</h3>
            <p>
              A Ostrion e uma plataforma SaaS para criacao e gerenciamento de orcamentos comerciais.
              O servico e oferecido nos planos Gratuito (limitado a 15 orcamentos/mes, com marca d&apos;agua
              Ostrion no PDF) e Pro (R$30/mes, ilimitado, sem marca d&apos;agua, clientes salvos).
            </p>

            <h3 className="font-semibold text-gray-800">2. Assinatura</h3>
            <p>
              A assinatura do plano Pro e processada pelo Mercado Pago, com cobranca recorrente mensal.
              Voce pode cancelar a qualquer momento pela pagina de Planos no dashboard. O cancelamento
              entra em vigor ao final do ciclo de cobranca atual.
            </p>

            <h3 className="font-semibold text-gray-800">3. Uso adequado</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>A plataforma destina-se a criacao de orcamentos comerciais legitimos</li>
              <li>Nao e permitido usar o servico para spam, phishing ou atividades ilegais</li>
              <li>Contas que violarem estes termos estao sujeitas a suspensao sem aviso previo</li>
            </ul>

            <h3 className="font-semibold text-gray-800">4. Limitacao de responsabilidade</h3>
            <p>
              A Ostrion nao se responsabiliza por perdas financeiras decorrentes do uso da plataforma.
              Voce e responsavel pela veracidade das informacoes inseridas nos orcamentos e pela
              comunicacao com seus clientes.
            </p>

            <h3 className="font-semibold text-gray-800">5. Alteracoes</h3>
            <p>
              Estes termos podem ser atualizados periodicamente. Alteracoes significativas serao
              comunicadas por email. O uso continuado da plataforma apos alteracoes constitui
              aceitacao dos novos termos.
            </p>
          </div>
        </section>

        {/* Seguranca */}
        <section className="mb-12">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            Seguranca
          </h2>
          <div className="bg-white rounded-xl shadow-md p-6 space-y-4 text-gray-600 text-sm leading-relaxed">
            <h3 className="font-semibold text-gray-800">Infraestrutura</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Hospedagem: Vercel + Supabase, ambos com certificacao SOC 2</li>
              <li>Criptografia TLS/SSL em todas as conexoes</li>
              <li>Dados em repouso criptografados (AES-256)</li>
              <li>Autenticacao via Supabase Auth com JWT e refresh tokens seguros</li>
            </ul>

            <h3 className="font-semibold text-gray-800">Protecao de dados</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Row Level Security (RLS): cada empresa acessa apenas seus proprios dados</li>
              <li>Validacao de propriedade em todas as operacoes de API (company_id check)</li>
              <li>Input validation: apenas campos permitidos sao aceitos nas requisicoes</li>
              <li>Webhooks com validacao HMAC-SHA256 contra falsificacao</li>
            </ul>

            <h3 className="font-semibold text-gray-800">Boas praticas</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Nenhum SQL injection: todas as queries sao parametrizadas pelo SDK do Supabase</li>
              <li>Nenhum XSS: React auto-escapa todo conteudo renderizado, sem dangerouslySetInnerHTML</li>
              <li>Senhas gerenciadas pelo Supabase Auth (hash bcrypt, nunca armazenadas em texto plano)</li>
              <li>Rate limiting e protecao contra abusos via infraestrutura da Vercel</li>
            </ul>

            <h3 className="font-semibold text-gray-800">Pagamentos</h3>
            <p>
              Nao armazenamos dados de cartao de credito. Todo o processamento de pagamentos
              e feito pelo Mercado Pago, que possui certificacao PCI DSS Level 1. As comunicacoes
              de webhook sao validadas por assinatura HMAC para garantir autenticidade.
            </p>
          </div>
        </section>

        {/* Contato */}
        <div className="bg-blue-50 rounded-xl p-6 text-center">
          <p className="text-gray-700 font-medium mb-2">Duvidas sobre nossas politicas?</p>
          <a
            href="mailto:suporte@ostrion.com.br"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            suporte@ostrion.com.br
          </a>
        </div>
      </main>

      <footer className="container mx-auto px-4 py-8 border-t text-center text-gray-500 text-sm">
        &copy; {new Date().getFullYear()} Ostrion. Todos os direitos reservados.
      </footer>
    </div>
  );
}
