const { getPool } = require("../db/pool");

async function ping() {
  const [rows] = await getPool().query("SELECT 1 AS ok");
  return rows[0]?.ok;
}

module.exports = { ping };
