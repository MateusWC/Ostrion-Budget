const { Client } = require("pg");
const url = process.env.DATABASE_URL;

const sql = `
INSERT INTO plans (name, price, billing_interval, features, highlighted) VALUES
  ('Starter', 29, 'monthly', '["Ate 50 orcamentos/mes", "PDF e Links Online", "Suporte por email"]', false),
  ('Professional', 79, 'monthly', '["Orcamentos ilimitados", "Personalizacao completa", "Relatorios avancados", "Suporte prioritario"]', true),
  ('Enterprise', 199, 'monthly', '["Tudo do Professional", "Usuarios ilimitados", "API e Integracoes", "Gerente de conta dedicado"]', false)
`;

async function main() {
  const c = new Client({ connectionString: url });
  try {
    await c.connect();
    const r = await c.query(sql);
    console.log("Planos inseridos:", r.rowCount);
  } catch (e) {
    console.error(e.message);
  } finally {
    await c.end();
  }
}

main();
