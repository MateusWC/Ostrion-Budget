import Link from "next/link";

export default function TermosPage() {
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
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Termos de Uso</h1>
        <p className="text-gray-500 text-sm mb-8">Ultima atualizacao: Julho de 2025</p>

        <div className="prose prose-gray max-w-none space-y-6">
          <section>
            <h2 className="text-xl font-bold text-gray-800 mb-3">1. Aceitacao dos Termos</h2>
            <p className="text-gray-600">Ao utilizar a plataforma Ostrion (&ldquo;Servico&rdquo;), voce concorda com estes Termos de Uso. Se nao concordar, nao utilize o Servico.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-800 mb-3">2. Descricao do Servico</h2>
            <p className="text-gray-600">Ostrion e uma plataforma gratuita para criacao e gerenciamento de orcamentos profissionais, com todos os recursos liberados.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-800 mb-3">3. Cadastro e Conta</h2>
            <p className="text-gray-600">Voce e responsavel por manter a confidencialidade de suas credenciais de acesso. Forneca informacoes verdadeiras e atualizadas.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-800 mb-3">4. Gratuidade e Pagamentos</h2>
            <p className="text-gray-600">
              A plataforma e gratuita, sem planos pagos, assinatura ou periodo de teste. Nao
              solicitamos dados de cartao de credito e nao processamos pagamentos.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-800 mb-3">5. Cancelamento e Exclusao de Conta</h2>
            <p className="text-gray-600">
              Voce pode solicitar a exclusao da sua conta a qualquer momento pelo email de suporte.
              Os dados sao removidos conforme a politica de privacidade e a legislacao aplicavel.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-800 mb-3">6. Uso Aceitavel</h2>
            <p className="text-gray-600">
              Voce concorda em nao utilizar o Servico para atividades ilegais, fraudulentas ou que violem
              direitos de terceiros. Reservamo-nos o direito de suspender contas que violem estes termos.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-800 mb-3">7. Limitacao de Responsabilidade</h2>
            <p className="text-gray-600">
              O Servico e fornecido &ldquo;como esta&rdquo;. Nao nos responsabilizamos por danos indiretos
              ou perda de dados, nos limites permitidos pela legislacao aplicavel.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-800 mb-3">8. Alteracoes nos Termos</h2>
            <p className="text-gray-600">
              Podemos atualizar estes termos a qualquer momento. Alteracoes significativas serao comunicadas
              por email com 30 dias de antecedencia.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-800 mb-3">9. Contato</h2>
            <p className="text-gray-600">
              Duvidas sobre estes termos? Entre em contato pelo email: suporte@ostrion.com.br
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
