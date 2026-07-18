import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendSubscriptionThankYou(to: string, name: string) {
  try {
    await resend.emails.send({
      from: "Ostrion <suporte@ostrion.com.br>",
      to,
      subject: "Bem-vindo ao Plano Pro!",
      html: `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
          <h1 style="color: #2563eb; font-size: 24px;">Obrigado por assinar o Plano Pro!</h1>
          <p>Ola ${name},</p>
          <p>Sua assinatura do <strong>Ostrion Pro</strong> foi confirmada. Agora voce tem acesso a:</p>
          <ul style="padding-left: 20px; line-height: 1.8;">
            <li>Orcamentos ilimitados</li>
            <li>Clientes salvos</li>
            <li>PDFs sem marca d'agua</li>
            <li>Suporte prioritario</li>
          </ul>
          <p>Acesse sua conta:</p>
          <a href="https://ostrion.com.br/dashboard" style="display: inline-block; background: linear-gradient(135deg, #2563eb, #7c3aed); color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">Ir para o Dashboard</a>
          <p style="margin-top: 32px; color: #9ca3af; font-size: 12px;">
            Qualquer duvida, responda este email ou entre em contato: suporte@ostrion.com.br
          </p>
        </div>
      `,
    });
  } catch (err) {
    console.error("Erro ao enviar email de agradecimento:", err);
  }
}
