const Health = require("../models/health.model");

async function health(req, res) {
  const ok = await Health.ping();
  res.json({ status: "ok", db: ok });
}

module.exports = { health };
