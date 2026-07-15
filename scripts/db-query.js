const { Client } = require("pg");
const url = process.env.DATABASE_URL;

async function run(sql) {
  const c = new Client({ connectionString: url });
  try {
    await c.connect();
    const r = await c.query(sql);
    console.log(JSON.stringify(r.rows, null, 2));
  } finally {
    await c.end();
  }
}

const sql = process.argv[2];
run(sql).catch(e => console.error(e.message));
