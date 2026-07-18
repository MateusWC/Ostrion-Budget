export function subscriptionThankYouTemplate(name: string) {
  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
</head>
<body style="margin:0;padding:0;background-color:#f9fafb;font-family:Arial,Helvetica,sans-serif;">

  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#f9fafb;padding:32px 16px;">
    <tr>
      <td align="center">

        <table width="480" cellpadding="0" cellspacing="0" role="presentation" style="max-width:480px;width:100%;">

          <!-- Logo/Brand -->
          <tr>
            <td align="center" style="padding-bottom:20px;">
              <span style="font-size:20px;font-weight:800;color:#2563eb;">Ostrion</span>
            </td>
          </tr>

          <!-- Card -->
          <tr>
            <td style="background-color:#ffffff;border-radius:16px;box-shadow:0 4px 12px rgba(0,0,0,0.05);overflow:hidden;">

              <!-- Header com gradiente -->
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                <tr>
                  <td align="center" style="background-color:#2563eb;background-image:linear-gradient(135deg,#2563eb,#9333ea);padding:36px 32px;">
                    <table cellpadding="0" cellspacing="0" role="presentation">
                      <tr>
                        <td align="center" style="width:56px;height:56px;background-color:rgba(255,255,255,0.2);border-radius:9999px;">
                          <span style="font-size:26px;line-height:56px;">&#127881;</span>
                        </td>
                      </tr>
                    </table>
                    <p style="margin:16px 0 4px;font-size:13px;color:#e0e7ff;text-transform:uppercase;letter-spacing:1.5px;font-weight:600;">Assinatura Confirmada</p>
                    <h1 style="margin:0;color:#ffffff;font-size:26px;font-weight:800;">Bem-vindo ao Plano Pro</h1>
                  </td>
                </tr>
              </table>

              <!-- Body -->
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                <tr>
                  <td style="padding:32px 32px 8px;">
                    <p style="margin:0 0 8px;font-size:16px;color:#1f2937;line-height:1.6;">Ola <strong>${name}</strong>,</p>
                    <p style="margin:0 0 24px;font-size:15px;color:#6b7280;line-height:1.6;">Sua assinatura do Ostrion Pro foi confirmada. Agora voce tem acesso ilimitado a todas as funcionalidades da plataforma.</p>
                  </td>
                </tr>
              </table>

              <!-- Features box (estilo card cinza do app) -->
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="padding:0 32px;">
                <tr>
                  <td style="background-color:#f9fafb;border-radius:12px;padding:20px;">
                    <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                      <tr>
                        <td style="padding-bottom:14px;">
                          <table cellpadding="0" cellspacing="0" role="presentation">
                            <tr>
                              <td style="width:26px;height:26px;background-color:#dcfce7;border-radius:8px;text-align:center;vertical-align:middle;font-size:13px;color:#16a34a;font-weight:bold;">&#10003;</td>
                              <td style="padding-left:12px;font-size:14px;color:#374151;font-weight:500;">Orcamentos ilimitados</td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding-bottom:14px;">
                          <table cellpadding="0" cellspacing="0" role="presentation">
                            <tr>
                              <td style="width:26px;height:26px;background-color:#dcfce7;border-radius:8px;text-align:center;vertical-align:middle;font-size:13px;color:#16a34a;font-weight:bold;">&#10003;</td>
                              <td style="padding-left:12px;font-size:14px;color:#374151;font-weight:500;">Clientes salvos com dados completos</td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding-bottom:14px;">
                          <table cellpadding="0" cellspacing="0" role="presentation">
                            <tr>
                              <td style="width:26px;height:26px;background-color:#dcfce7;border-radius:8px;text-align:center;vertical-align:middle;font-size:13px;color:#16a34a;font-weight:bold;">&#10003;</td>
                              <td style="padding-left:12px;font-size:14px;color:#374151;font-weight:500;">PDFs profissionais sem marca d&apos;agua</td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <table cellpadding="0" cellspacing="0" role="presentation">
                            <tr>
                              <td style="width:26px;height:26px;background-color:#dcfce7;border-radius:8px;text-align:center;vertical-align:middle;font-size:13px;color:#16a34a;font-weight:bold;">&#10003;</td>
                              <td style="padding-left:12px;font-size:14px;color:#374151;font-weight:500;">Suporte prioritario</td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                <tr>
                  <td align="center" style="padding:28px 32px 8px;">
                    <!--[if mso]>
                    <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="https://ostrion.com.br/dashboard" style="height:48px;v-text-anchor:middle;width:280px;" arcsize="20%" strokecolor="#2563eb" fillcolor="#2563eb">
                    <w:anchorlock/>
                    <center style="color:#ffffff;font-family:Arial,sans-serif;font-size:15px;font-weight:700;">Ir para o Dashboard</center>
                    </v:roundrect>
                    <![endif]-->
                    <!--[if !mso]><!-- -->
                    <a href="https://ostrion.com.br/dashboard" style="display:inline-block;background-color:#2563eb;background-image:linear-gradient(135deg,#2563eb,#9333ea);color:#ffffff;text-decoration:none;padding:14px 44px;border-radius:10px;text-align:center;font-size:15px;font-weight:700;font-family:Arial,Helvetica,sans-serif;">Ir para o Dashboard</a>
                    <!--<![endif]-->
                  </td>
                </tr>
              </table>

              <!-- Footer info box -->
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                <tr>
                  <td style="padding:20px 32px 32px;">
                    <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                      <tr>
                        <td style="background-color:#f9fafb;border-radius:12px;padding:16px;text-align:center;">
                          <p style="margin:0;font-size:13px;color:#6b7280;line-height:1.6;">
                            Duvidas? Fale com a gente em<br>
                            <a href="mailto:suporte@ostrion.com.br" style="color:#2563eb;text-decoration:none;font-weight:600;">suporte@ostrion.com.br</a>
                          </p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Footer fora do card -->
          <tr>
            <td align="center" style="padding-top:24px;">
              <p style="margin:0;font-size:12px;color:#9ca3af;">Ostrion &mdash; Sistema de Orcamentos Inteligente</p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>`;
}
