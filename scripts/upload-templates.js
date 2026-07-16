const fs = require("fs");
const path = require("path");

const confirmHtml = fs.readFileSync(path.join(process.cwd(), "email-templates/confirm-signup.html"), "utf8").replace(/\n\s*/g, " ").trim();
const resetHtml = fs.readFileSync(path.join(process.cwd(), "email-templates/reset-password.html"), "utf8").replace(/\n\s*/g, " ").trim();

const body = {
  smtp_host: "smtp.resend.com",
  smtp_port: "587",
  smtp_user: "resend",
  smtp_pass: process.env.RESEND_API_KEY,
  smtp_sender_name: "Ostrion",
  smtp_admin_email: "suporte@ostrion.com.br",
  mailer_templates_confirmation_content: confirmHtml,
  mailer_templates_recovery_content: resetHtml,
  mailer_subjects_confirmation: "Confirme seu email - Ostrion",
  mailer_subjects_recovery: "Redefina sua senha - Ostrion",
};

const options = {
  method: "PATCH",
  headers: {
    Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify(body),
};

fetch("https://api.supabase.com/v1/projects/fetgfqitgpgnnpswvsfl/config/auth", options)
  .then(async (r) => {
    const text = await r.text();
    console.log("Status:", r.status);
    if (r.ok) {
      console.log("SMTP e templates configurados!");
    } else {
      console.log("Erro:", text.substring(0, 800));
    }
  })
  .catch((e) => console.error(e));
