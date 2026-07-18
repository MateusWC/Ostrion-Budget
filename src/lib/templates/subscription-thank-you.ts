export function subscriptionThankYouTemplate(name: string) {
  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#f3f4f6;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f3f4f6;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="500" cellpadding="0" cellspacing="0" style="max-width:500px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#2563eb,#7c3aed);border-radius:16px 16px 0 0;padding:40px 32px;text-align:center;">
              <p style="margin:0;font-size:14px;color:rgba(255,255,255,0.8);text-transform:uppercase;letter-spacing:2px;">Assinatura Confirmada</p>
              <h1 style="margin:12px 0 0;color:#fff;font-size:28px;font-weight:800;">Bem-vindo ao Plano Pro</h1>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="background:#fff;padding:40px 32px;border-radius:0 0 16px 16px;">

              <p style="margin:0 0 8px;font-size:16px;color:#374151;line-height:1.6;">Ola <strong>${name}</strong>,</p>
              <p style="margin:0 0 24px;font-size:16px;color:#6b7280;line-height:1.6;">Sua assinatura do Ostrion Pro esta ativa. Agora voce tem acesso ilimitado a todas as funcionalidades da plataforma.</p>

              <!-- Features -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:32px;">
                <tr>
                  <td style="padding:12px 0;border-bottom:1px solid #f3f4f6;">
                    <table cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="width:32px;vertical-align:middle;">
                          <span style="display:inline-block;width:28px;height:28px;background:#dcfce7;border-radius:8px;text-align:center;line-height:28px;font-size:14px;">&#10003;</span>
                        </td>
                        <td style="padding-left:12px;font-size:15px;color:#374151;">Orcamentos ilimitados</td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 0;border-bottom:1px solid #f3f4f6;">
                    <table cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="width:32px;vertical-align:middle;">
                          <span style="display:inline-block;width:28px;height:28px;background:#dcfce7;border-radius:8px;text-align:center;line-height:28px;font-size:14px;">&#10003;</span>
                        </td>
                        <td style="padding-left:12px;font-size:15px;color:#374151;">Clientes salvos com dados completos</td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 0;border-bottom:1px solid #f3f4f6;">
                    <table cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="width:32px;vertical-align:middle;">
                          <span style="display:inline-block;width:28px;height:28px;background:#dcfce7;border-radius:8px;text-align:center;line-height:28px;font-size:14px;">&#10003;</span>
                        </td>
                        <td style="padding-left:12px;font-size:15px;color:#374151;">PDFs profissionais sem marca d'agua</td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 0;">
                    <table cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="width:32px;vertical-align:middle;">
                          <span style="display:inline-block;width:28px;height:28px;background:#dcfce7;border-radius:8px;text-align:center;line-height:28px;font-size:14px;">&#10003;</span>
                        </td>
                        <td style="padding-left:12px;font-size:15px;color:#374151;">Suporte prioritario</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- CTA -->
              <a href="https://ostrion.com.br/dashboard" style="display:block;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;text-decoration:none;padding:16px 0;border-radius:12px;text-align:center;font-size:16px;font-weight:700;letter-spacing:0.5px;">Ir para o Dashboard</a>

              <!-- Divider -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin:32px 0 24px;">
                <tr>
                  <td style="border-top:1px solid #e5e7eb;"></td>
                </tr>
              </table>

              <!-- Footer -->
              <p style="margin:0 0 8px;font-size:13px;color:#9ca3af;text-align:center;">
                Ostrion — Sistema de Orcamentos Inteligente
              </p>
              <p style="margin:0;font-size:13px;color:#9ca3af;text-align:center;">
                Duvidas? Responda este email ou fale com <a href="mailto:suporte@ostrion.com.br" style="color:#2563eb;text-decoration:underline;">suporte@ostrion.com.br</a>
              </p>

            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
