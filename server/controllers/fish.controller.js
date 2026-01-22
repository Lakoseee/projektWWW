const Fish = require("../models/fish.model");

async function listFish(req, res) {
  const rows = await Fish.getAll();
  res.json({ data: rows });
}

async function getFish(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: { message: "Invalid fish id" } });
  }

  const row = await Fish.getById(id);
  if (!row) return res.status(404).json({ error: { message: "fish not found" } });

  res.json({ data: row });
}

module.exports = { listFish, getFish };
