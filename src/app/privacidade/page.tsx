import Link from "next/link";

export default function PrivacidadePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <Link href="/" className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Ostrion
          </Link>
        </div>
      </header>
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Politica de Privacidade</h1>
        <p className="text-gray-500 text-sm mb-8">Ultima atualizacao: Julho de 2025</p>

        <div className="prose prose-gray max-w-none space-y-6">
          <section>
            <h2 className="text-xl font-bold text-gray-800 mb-3">1. Dados Coletados</h2>
            <p className="text-gray-600">Coletamos as seguintes informacoes:</p>
            <ul className="list-disc pl-5 text-gray-600 space-y-1 mt-2">
              <li>Nome completo e email (cadastro)</li>
              <li>Dados da empresa (nome, CNPJ)</li>
              <li>Dados de clientes cadastrados por voce</li>
              <li>Orcamentos e seus itens</li>
              <li>Dados de pagamento (processados pelo Mercado Pago — nao armazenamos dados de cartao)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-800 mb-3">2. Finalidade do Tratamento</h2>
            <p className="text-gray-600">Utilizamos seus dados para:</p>
            <ul className="list-disc pl-5 text-gray-600 space-y-1 mt-2">
              <li>Fornecer o servico de orcamentos</li>
              <li>Processar pagamentos e gerenciar assinaturas</li>
              <li>Enviar comunicacoes sobre o servico</li>
              <li>Melhorar a plataforma</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-800 mb-3">3. Compartilhamento de Dados</h2>
            <p className="text-gray-600">
              Seus dados sao armazenados no Supabase (infraestrutura AWS). Compartilhamos dados com:
            </p>
            <ul className="list-disc pl-5 text-gray-600 space-y-1 mt-2">
              <li><strong>Supabase</strong> — banco de dados e autenticacao</li>
              <li><strong>Mercado Pago</strong> — processamento de pagamentos</li>
              <li><strong>Resend</strong> — envio de emails transacionais</li>
            </ul>
            <p className="text-gray-600 mt-2">Nao vendemos seus dados para terceiros.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-800 mb-3">4. Seus Direitos (LGPD)</h2>
            <p className="text-gray-600">Voce tem direito a:</p>
            <ul className="list-disc pl-5 text-gray-600 space-y-1 mt-2">
              <li>Acessar seus dados</li>
              <li>Corrigir dados incompletos ou incorretos</li>
              <li>Solicitar a exclusao dos seus dados</li>
              <li>Revogar consentimento a qualquer momento</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-800 mb-3">5. Retencao de Dados</h2>
            <p className="text-gray-600">
              Mantemos seus dados enquanto sua conta estiver ativa. Apos a exclusao da conta, os dados
              sao removidos em ate 30 dias, exceto quando exigido por lei.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-800 mb-3">6. Seguranca</h2>
            <p className="text-gray-600">
              Utilizamos criptografia em transito (HTTPS) e em repouso. O acesso ao banco de dados e
              protegido por autenticacao e politicas de acesso (RLS).
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-800 mb-3">7. Contato</h2>
            <p className="text-gray-600">
              Para exercer seus direitos ou tirar duvidas: contato@ostrion.app
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
