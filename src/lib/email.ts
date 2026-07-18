import { Resend } from "resend";
import { subscriptionThankYouTemplate } from "@/lib/templates/subscription-thank-you";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendSubscriptionThankYou(to: string, name: string) {
  try {
    await resend.emails.send({
      from: "Ostrion <suporte@ostrion.com.br>",
      to,
      subject: "Bem-vindo ao Plano Pro!",
      html: subscriptionThankYouTemplate(name),
    });
  } catch (err) {
    console.error("Erro ao enviar email de agradecimento:", err);
  }
}
