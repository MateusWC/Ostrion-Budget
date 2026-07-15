import OstrionIcon from "@/components/OstrionIcon";
import Link from "next/link";

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 max-w-4xl pt-2">
        {/* Voltar */}
        <Link href="/" className="inline-flex items-center text-blue-600 hover:text-blue-700 text-xs mb-1">
          <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Voltar para Home
        </Link>

        {/* Orçamento */}
        <div className="bg-white rounded-lg shadow-lg p-3 md:p-6 pt-2">
          {/* Header com Logo e Dados da Empresa */}
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 mb-4 pb-4 border-b-2">
            <div className="flex flex-col -mt-2">
              <OstrionIcon className="w-24 h-24 md:w-32 md:h-32 mb-2" />
              <h2 className="text-2xl md:text-3xl font-bold text-blue-600 mb-2">ORÇAMENTO</h2>
              <p className="text-gray-600 text-xs md:text-sm"><strong>Nº:</strong> 2025-001</p>
              <p className="text-gray-600 text-xs md:text-sm"><strong>Emissão:</strong> 01/01/2026</p>
              <p className="text-gray-600 text-xs md:text-sm"><strong>Validade:</strong> 15/01/2026</p>
            </div>
            
            <div className="md:text-right">
              <h1 className="text-xl md:text-2xl font-bold text-gray-800 mb-2">Empresa Exemplo Ltda</h1>
              <p className="text-gray-600 text-xs md:text-sm">CNPJ: 12.345.678/0001-90</p>
              <p className="text-gray-600 text-xs md:text-sm">WhatsApp: (11) 98765-4321</p>
              <p className="text-gray-600 text-xs md:text-sm break-all">Email: contato@empresaexemplo.com.br</p>
            </div>
          </div>

          {/* Dados do Cliente */}
          <div className="mb-8 pb-6 border-b">
            <h3 className="text-lg font-bold text-gray-800 mb-3">CLIENTE</h3>
            <p className="text-gray-700"><strong>Nome:</strong> João da Silva</p>
            <p className="text-gray-600 text-sm">Email: joao.silva@email.com</p>
            <p className="text-gray-600 text-sm">Telefone: (11) 91234-5678</p>
          </div>

          {/* Tabela de Itens */}
          <div className="mb-8">
            <h3 className="text-base md:text-lg font-bold text-gray-800 mb-4">ITENS DO ORÇAMENTO</h3>
            
            {/* Versão Mobile com Cards */}
            <div className="md:hidden space-y-3">
              {/* Item 1 */}
              <div className="border-2 border-gray-200 rounded-lg p-3">
                <div className="mb-2">
                  <strong className="text-sm text-gray-800">Desenvolvimento de Website</strong>
                  <p className="text-xs text-gray-500">Website institucional responsivo com 5 páginas</p>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-gray-500">Qtd:</span>
                    <span className="font-semibold text-gray-700 ml-1">1</span>
                  </div>
                  <div className="text-center">
                    <span className="text-gray-500">Unit.:</span>
                    <span className="font-semibold text-gray-700 ml-1">R$ 3.500,00</span>
                  </div>
                  <div className="text-right">
                    <span className="text-gray-500">Total:</span>
                    <span className="font-bold text-blue-600 ml-1">R$ 3.500,00</span>
                  </div>
                </div>
              </div>

              {/* Item 2 */}
              <div className="border-2 border-gray-200 rounded-lg p-3">
                <div className="mb-2">
                  <strong className="text-sm text-gray-800">Identidade Visual Completa</strong>
                  <p className="text-xs text-gray-500">Logo, cartão de visitas, papel timbrado</p>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-gray-500">Qtd:</span>
                    <span className="font-semibold text-gray-700 ml-1">1</span>
                  </div>
                  <div className="text-center">
                    <span className="text-gray-500">Unit.:</span>
                    <span className="font-semibold text-gray-700 ml-1">R$ 1.200,00</span>
                  </div>
                  <div className="text-right">
                    <span className="text-gray-500">Total:</span>
                    <span className="font-bold text-blue-600 ml-1">R$ 1.200,00</span>
                  </div>
                </div>
              </div>

              {/* Item 3 */}
              <div className="border-2 border-gray-200 rounded-lg p-3">
                <div className="mb-2">
                  <strong className="text-sm text-gray-800">Hospedagem Anual</strong>
                  <p className="text-xs text-gray-500">Hospedagem premium com SSL incluso</p>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-gray-500">Qtd:</span>
                    <span className="font-semibold text-gray-700 ml-1">12</span>
                  </div>
                  <div className="text-center">
                    <span className="text-gray-500">Unit.:</span>
                    <span className="font-semibold text-gray-700 ml-1">R$ 50,00</span>
                  </div>
                  <div className="text-right">
                    <span className="text-gray-500">Total:</span>
                    <span className="font-bold text-blue-600 ml-1">R$ 600,00</span>
                  </div>
                </div>
              </div>

              {/* Item 4 */}
              <div className="border-2 border-gray-200 rounded-lg p-3">
                <div className="mb-2">
                  <strong className="text-sm text-gray-800">Suporte Técnico</strong>
                  <p className="text-xs text-gray-500">Manutenção e suporte por 6 meses</p>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-gray-500">Qtd:</span>
                    <span className="font-semibold text-gray-700 ml-1">6</span>
                  </div>
                  <div className="text-center">
                    <span className="text-gray-500">Unit.:</span>
                    <span className="font-semibold text-gray-700 ml-1">R$ 150,00</span>
                  </div>
                  <div className="text-right">
                    <span className="text-gray-500">Total:</span>
                    <span className="font-bold text-blue-600 ml-1">R$ 900,00</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Versão Desktop com Tabela */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700 text-sm">Item</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-700 text-sm">Qtd</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700 text-sm">Valor Unit.</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700 text-sm">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  <tr>
                    <td className="py-3 px-4 text-gray-700">
                      <strong className="text-sm">Desenvolvimento de Website</strong>
                      <p className="text-sm text-gray-500">Website institucional responsivo com 5 páginas</p>
                    </td>
                    <td className="text-center py-3 px-4 text-gray-700 text-sm">1</td>
                    <td className="text-right py-3 px-4 text-gray-700 text-sm whitespace-nowrap">R$ 3.500,00</td>
                    <td className="text-right py-3 px-4 font-semibold text-gray-800 text-sm whitespace-nowrap">R$ 3.500,00</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-gray-700">
                      <strong className="text-sm">Identidade Visual Completa</strong>
                      <p className="text-sm text-gray-500">Logo, cartão de visitas, papel timbrado</p>
                    </td>
                    <td className="text-center py-3 px-4 text-gray-700 text-sm">1</td>
                    <td className="text-right py-3 px-4 text-gray-700 text-sm whitespace-nowrap">R$ 1.200,00</td>
                    <td className="text-right py-3 px-4 font-semibold text-gray-800 text-sm whitespace-nowrap">R$ 1.200,00</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-gray-700">
                      <strong className="text-sm">Hospedagem Anual</strong>
                      <p className="text-sm text-gray-500">Hospedagem premium com SSL incluso</p>
                    </td>
                    <td className="text-center py-3 px-4 text-gray-700 text-sm">12</td>
                    <td className="text-right py-3 px-4 text-gray-700 text-sm whitespace-nowrap">R$ 50,00</td>
                    <td className="text-right py-3 px-4 font-semibold text-gray-800 text-sm whitespace-nowrap">R$ 600,00</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-gray-700">
                      <strong className="text-sm">Suporte Técnico</strong>
                      <p className="text-sm text-gray-500">Manutenção e suporte por 6 meses</p>
                    </td>
                    <td className="text-center py-3 px-4 text-gray-700 text-sm">6</td>
                    <td className="text-right py-3 px-4 text-gray-700 text-sm whitespace-nowrap">R$ 150,00</td>
                    <td className="text-right py-3 px-4 font-semibold text-gray-800 text-sm whitespace-nowrap">R$ 900,00</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Total */}
          <div className="mb-8">
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg p-4 md:p-8">
              <div className="flex justify-between items-center mb-2 md:mb-3">
                <span className="text-sm md:text-lg text-gray-600">Subtotal:</span>
                <span className="text-sm md:text-lg text-gray-700 font-semibold">R$ 6.200,00</span>
              </div>
              <div className="flex justify-between items-center mb-4 md:mb-6 pb-4 md:pb-6 border-b-2">
                <span className="text-sm md:text-lg text-gray-600">Desconto:</span>
                <span className="text-sm md:text-lg text-green-600 font-semibold">- R$ 200,00</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-lg md:text-2xl font-bold text-gray-800">TOTAL:</span>
                <span className="text-2xl md:text-4xl font-bold text-blue-600">R$ 6.000,00</span>
              </div>
            </div>
          </div>

          {/* Forma de Pagamento */}
          <div className="mb-8 pb-6 border-b">
            <h3 className="text-lg font-bold text-gray-800 mb-3">FORMA DE PAGAMENTO</h3>
            <ul className="space-y-2 text-gray-700">
              <li className="flex items-start">
                <svg className="w-5 h-5 text-blue-600 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                À vista: 5% de desconto (R$ 5.700,00)
              </li>
              <li className="flex items-start">
                <svg className="w-5 h-5 text-blue-600 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Parcelado em 3x de R$ 2.000,00 (sem juros)
              </li>
              <li className="flex items-start">
                <svg className="w-5 h-5 text-blue-600 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Até 6x no cartão (consultar taxas)
              </li>
            </ul>
          </div>

          {/* Observações e Avisos */}
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
            <div className="flex">
              <svg className="w-5 h-5 text-yellow-600 mr-3 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <p className="text-sm font-semibold text-yellow-800 mb-1">Observações Importantes:</p>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• Este orçamento tem validade até 15/01/2026</li>
                  <li>• Valores sujeitos a alteração sem aviso prévio após a data de validade</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <button className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition">
              Aceitar Orçamento
            </button>
            <button className="flex-1 px-6 py-3 bg-white text-gray-700 border-2 border-gray-300 rounded-lg font-semibold hover:border-blue-600 transition">
              Baixar PDF
            </button>
            <button className="flex-1 px-6 py-3 bg-white text-gray-700 border-2 border-gray-300 rounded-lg font-semibold hover:border-green-600 transition">
              Enviar no WhatsApp
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-gray-500 text-sm">
          <p>Orçamento gerado por <strong className="text-blue-600">Ostrion</strong></p>
        </div>
      </div>
    </div>
  );
}
