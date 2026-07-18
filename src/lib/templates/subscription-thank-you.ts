export function subscriptionThankYouTemplate(name: string) {
  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
</head>
<body style="margin:0;padding:0;background-color:#f3f4f6;font-family:Arial,Helvetica,sans-serif;">

  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#f3f4f6;padding:40px 0;">
    <tr>
      <td align="center">

        <table width="500" cellpadding="0" cellspacing="0" role="presentation" style="max-width:500px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="background-color:#2563eb;border-radius:16px 16px 0 0;padding:40px 32px;text-align:center;">
              <p style="margin:0;font-size:14px;color:#ffffff;text-transform:uppercase;letter-spacing:2px;">Assinatura Confirmada</p>
              <h1 style="margin:12px 0 0;color:#ffffff;font-size:28px;font-weight:800;line-height:1.2;">Bem-vindo ao<br>Plano Pro</h1>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="background-color:#ffffff;padding:40px 32px;border-radius:0 0 16px 16px;">

              <p style="margin:0 0 12px;font-size:16px;color:#374151;line-height:1.6;">Ola <strong>${name}</strong>,</p>
              <p style="margin:0 0 28px;font-size:16px;color:#6b7280;line-height:1.6;">Sua assinatura do Ostrion Pro foi confirmada. Agora voce tem acesso ilimitado a todas as funcionalidades da plataforma.</p>

              <!-- Features -->
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:32px;">
                <tr>
                  <td style="padding:12px 0;border-bottom:1px solid #f3f4f6;">
                    <span style="display:inline-block;width:24px;height:24px;background-color:#dcfce7;border-radius:6px;text-align:center;line-height:24px;font-size:13px;vertical-align:middle;">&#10003;</span>
                    <span style="display:inline;font-size:15px;color:#374151;vertical-align:middle;padding-left:10px;">Orcamentos ilimitados</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 0;border-bottom:1px solid #f3f4f6;">
                    <span style="display:inline-block;width:24px;height:24px;background-color:#dcfce7;border-radius:6px;text-align:center;line-height:24px;font-size:13px;vertical-align:middle;">&#10003;</span>
                    <span style="display:inline;font-size:15px;color:#374151;vertical-align:middle;padding-left:10px;">Clientes salvos com dados completos</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 0;border-bottom:1px solid #f3f4f6;">
                    <span style="display:inline-block;width:24px;height:24px;background-color:#dcfce7;border-radius:6px;text-align:center;line-height:24px;font-size:13px;vertical-align:middle;">&#10003;</span>
                    <span style="display:inline;font-size:15px;color:#374151;vertical-align:middle;padding-left:10px;">PDFs profissionais sem marca d&apos;agua</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 0;">
                    <span style="display:inline-block;width:24px;height:24px;background-color:#dcfce7;border-radius:6px;text-align:center;line-height:24px;font-size:13px;vertical-align:middle;">&#10003;</span>
                    <span style="display:inline;font-size:15px;color:#374151;vertical-align:middle;padding-left:10px;">Suporte prioritario</span>
                  </td>
                </tr>
              </table>

              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:32px;">
                <tr>
                  <td align="center">
                    <!--[if mso]>
                    <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="https://ostrion.com.br/dashboard" style="height:50px;v-text-anchor:middle;width:300px;" arcsize="24%" strokecolor="#2563eb" fillcolor="#2563eb">
                    <w:anchorlock/>
                    <center style="color:#ffffff;font-family:Arial,sans-serif;font-size:16px;font-weight:700;letter-spacing:0.5px;">Ir para o Dashboard</center>
                    </v:roundrect>
                    <![endif]-->
                    <!--[if !mso]><!-- -->
                    <a href="https://ostrion.com.br/dashboard" style="display:inline-block;background-color:#2563eb;color:#ffffff;text-decoration:none;padding:14px 48px;border-radius:12px;text-align:center;font-size:16px;font-weight:700;letter-spacing:0.5px;font-family:Arial,Helvetica,sans-serif;">Ir para o Dashboard</a>
                    <!--<![endif]-->
                  </td>
                </tr>
              </table>

              <!-- Divider -->
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:24px;">
                <tr>
                  <td style="border-top:1px solid #e5e7eb;"></td>
                </tr>
              </table>

              <!-- Footer -->
              <p style="margin:0 0 8px;font-size:13px;color:#9ca3af;text-align:center;">
                Ostrion &mdash; Sistema de Orcamentos Inteligente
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
