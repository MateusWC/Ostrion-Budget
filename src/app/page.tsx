import OstrionIcon from "@/components/OstrionIcon";
import { createClient } from "@/lib/supabase/server";

interface Plan {
  id: string;
  name: string;
  price: number;
  features: string[];
  highlighted: boolean;
}

export default async function Home() {
  const supabase = await createClient();
  const { data: plans } = await supabase.from("plans").select("*").order("price");

  const plansData: Plan[] = plans || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="container mx-auto px-4 py-3">
        <nav className="flex items-center justify-between">
          <div className="text-blue-600">
            <OstrionIcon className="w-20 h-20" />
          </div>
          <div className="hidden md:flex items-center space-x-8">
            <a href="#recursos" className="text-gray-600 hover:text-blue-600 transition">
              Recursos
            </a>
            <a href="#planos" className="text-gray-600 hover:text-blue-600 transition">
              Planos
            </a>
            <a href="mailto:suporte@ostrion.com.br" className="text-gray-600 hover:text-blue-600 transition">
              Contato
            </a>
             <a href="/auth?mode=login" className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition">
               Login
             </a>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            Crie Orcamentos{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Profissionais
            </span>
            <br />
            em Minutos
          </h1>
          <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
            A plataforma completa para empresarios criarem, gerenciarem e compartilharem orcamentos com seus clientes.
            Simples, rapido e profissional.
          </p>
           <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/auth" className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg text-lg font-semibold hover:shadow-xl transition text-center">
              Comece agora
            </a>
            <a href="/demo" className="px-8 py-4 bg-white text-gray-800 rounded-lg text-lg font-semibold border-2 border-gray-200 hover:border-blue-600 transition text-center">
              Ver Demonstracao
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="recursos" className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Tudo que voce precisa para{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              vender mais
            </span>
          </h2>
          <p className="text-xl text-gray-600">Ferramentas poderosas para otimizar seu processo de vendas</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Feature 1 */}
          <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition">
            <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold mb-3">Orcamentos Personalizados</h3>
            <p className="text-gray-600">
              Crie orcamentos profissionais com sua marca em poucos cliques.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition">
            <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold mb-3">PDF Profissional</h3>
            <p className="text-gray-600">
              Gere PDFs elegantes automaticamente, prontos para impressao ou envio por email.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition">
            <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold mb-3">Link Online</h3>
            <p className="text-gray-600">
              Compartilhe orcamentos via link exclusivo. Seus clientes visualizam de qualquer dispositivo.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition">
            <div className="w-14 h-14 bg-yellow-100 rounded-xl flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold mb-3">App Mobile</h3>
            <p className="text-gray-600">
              Acesse pelo celular, tablet ou computador. Disponivel para Android e Web.
            </p>
          </div>

          {/* Feature 5 */}
          <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition">
            <div className="w-14 h-14 bg-red-100 rounded-xl flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold mb-3">Relatorios e Analytics</h3>
            <p className="text-gray-600">
              Acompanhe quantos orcamentos enviou, taxa de conversao e muito mais.
            </p>
          </div>

          {/* Feature 6 */}
          <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition">
            <div className="w-14 h-14 bg-indigo-100 rounded-xl flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold mb-3">100% Seguro</h3>
            <p className="text-gray-600">
              Seus dados e dos seus clientes protegidos com criptografia de ponta a ponta.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Section - Dynamic from DB */}
      <section id="planos" className="container mx-auto px-4 py-20 bg-gradient-to-br from-blue-50 to-purple-50 rounded-3xl my-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Planos para todo{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              tamanho de negocio
            </span>
          </h2>
          <p className="text-xl text-gray-600">Escolha o plano ideal para voce. Cancele quando quiser.</p>
        </div>

        <div className={`grid gap-8 max-w-4xl mx-auto ${plansData.length === 1 ? "grid-cols-1 justify-center" : "md:grid-cols-2"}`}>
          {plansData.map((plan) => {
            const isPro = plan.price > 0;
            const isFree = plan.price === 0;

            return (
              <div
                key={plan.id}
                className={`relative p-8 rounded-2xl transition-all ${
                  plan.highlighted
                    ? "bg-gradient-to-br from-blue-600 to-purple-600 shadow-2xl scale-105"
                    : "bg-white shadow-lg border border-gray-100"
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white/20 text-white text-xs font-bold px-4 py-1 rounded-full backdrop-blur">
                    MAIS POPULAR
                  </div>
                )}

                <h3 className={`text-2xl font-bold mb-2 ${plan.highlighted ? "text-white" : "text-gray-800"}`}>
                  {plan.name}
                </h3>
                <p className={`mb-6 ${plan.highlighted ? "text-blue-100" : "text-gray-600"}`}>
                  {isFree ? "Para quem esta comecando" : "Para empresas em crescimento"}
                </p>

                <div className="mb-6">
                  {isPro ? (
                    <>
                      <span className={`text-2xl line-through mr-2 ${plan.highlighted ? "text-white/50" : "text-gray-400"}`}>
                        R$ 50
                      </span>
                      <span className={`text-5xl font-bold ${plan.highlighted ? "text-white" : "text-gray-800"}`}>
                        R$ {plan.price}
                      </span>
                    </>
                  ) : (
                    <span className={`text-5xl font-bold ${plan.highlighted ? "text-white" : "text-gray-800"}`}>
                      Gratis
                    </span>
                  )}
                  <span className={`${plan.highlighted ? "text-blue-100" : "text-gray-500"}`}>/mes</span>
                </div>

                {Array.isArray(plan.features) && plan.features.length > 0 && (
                  <ul className={`space-y-4 mb-8 ${plan.highlighted ? "text-white" : "text-gray-600"}`}>
                    {plan.features.map((f: string, i: number) => (
                      <li key={i} className="flex items-center">
                        <svg className={`w-5 h-5 mr-3 shrink-0 ${plan.highlighted ? "text-white" : "text-green-500"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        {f}
                      </li>
                    ))}
                  </ul>
                )}

                <a
                  href={isFree ? "/auth" : "/auth"}
                  className={`block w-full py-3 rounded-lg font-semibold text-center transition ${
                    plan.highlighted
                      ? "bg-white text-blue-600 hover:shadow-lg"
                      : isFree
                        ? "bg-gray-100 text-gray-800 hover:bg-gray-200"
                        : "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-lg"
                  }`}
                >
                  {isFree ? "Comecar Gratis" : "Assinar Pro"}
                </a>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl p-12 md:p-20 text-center text-white">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Pronto para transformar seus orcamentos?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
            Junte-se a centenas de empresarios que ja estao criando orcamentos profissionais com Ostrion.
          </p>
          <a href="/auth" className="inline-block px-8 py-4 bg-white text-blue-600 rounded-lg text-lg font-semibold hover:shadow-2xl transition">
            Acessar Plataforma
          </a>
          <p className="mt-4 text-sm opacity-75">Nao precisa cartao de credito &bull; Cancele quando quiser</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-12 border-t">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="text-blue-600">
                <OstrionIcon className="w-8 h-8" />
              </div>
              <span className="text-xl font-bold">Ostrion</span>
            </div>
            <p className="text-gray-600 text-sm">
              Simplificando a criacao de orcamentos profissionais.
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-4">Produto</h4>
            <ul className="space-y-2 text-gray-600 text-sm">
              <li><a href="#recursos" className="hover:text-blue-600">Recursos</a></li>
              <li><a href="#planos" className="hover:text-blue-600">Precos</a></li>
              <li><a href="mailto:suporte@ostrion.com.br" className="hover:text-blue-600">Suporte</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Empresa</h4>
            <ul className="space-y-2 text-gray-600 text-sm">
              <li><a href="#" className="hover:text-blue-600">Sobre</a></li>
              <li><a href="#" className="hover:text-blue-600">Blog</a></li>
              <li><a href="mailto:suporte@ostrion.com.br" className="hover:text-blue-600">Contato</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Legal</h4>
            <ul className="space-y-2 text-gray-600 text-sm">
              <li><a href="#" className="hover:text-blue-600">Privacidade</a></li>
              <li><a href="#" className="hover:text-blue-600">Termos</a></li>
              <li><a href="#" className="hover:text-blue-600">Seguranca</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t text-center text-gray-600 text-sm">
          <p>&copy; 2025 Ostrion. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
