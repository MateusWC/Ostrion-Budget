const { Client } = require("pg");
const fs = require("fs");
const url = process.env.DATABASE_URL;

async function main() {
  const sql = fs.readFileSync(__dirname + "/schema.sql", "utf8");
  const c = new Client({ connectionString: url });
  try {
    await c.connect();
    await c.query(sql);
    console.log("Schema criado com sucesso!");
  } catch (e) {
    console.error("Erro:", e.message);
    console.error(e.stack);
  } finally {
    await c.end();
  }
}

main();
