const Fish = require("../models/fish.model");

async function createFish(req, res) {
  const {
    common_name,
    latin_name,
    environment,
    type,
    max_length_cm,
    max_weight_kg,
    description,
    occurrence,
    curiosities,
    image_url,

    // uwaga: w Twoim starym kodzie było max_lenght_cm (literówka).
    // obsłużmy oba, żeby nic się nie wywaliło:
    max_lenght_cm,
  } = req.body;

  if (!common_name || typeof common_name !== "string") {
    return res.status(400).json({ error: { message: "common_name is required" } });
  }

  const envAllowed = ["fresh", "salt", "mixed"];
  if (environment && !envAllowed.includes(environment)) {
    return res.status(400).json({ error: { message: "Invalid environment" } });
  }

  await Fish.createFish({
    common_name,
    latin_name: latin_name || null,
    environment: environment || null,
    type: type || null,
    max_length_cm: max_length_cm ?? max_lenght_cm ?? null,
    max_weight_kg: max_weight_kg ?? null,
    description: description || null,
    occurrence: occurrence || null,
    curiosities: curiosities || null,
    image_url: image_url || null,
    created_by: req.user.sub,
  });

  res.status(201).json({ message: "Fish created" });
}

async function updateFish(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: { message: "Invalid fish id" } });
  }

  const affected = await Fish.updateFish(id, req.body);
  if (affected === 0) return res.status(404).json({ error: { message: "Fish not found" } });

  res.json({ message: "Fish updated" });
}

async function deleteFish(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: { message: "Invalid fish id" } });
  }

  const affected = await Fish.deleteFish(id);
  if (affected === 0) return res.status(404).json({ error: { message: "Fish not found" } });

  res.status(204).send();
}

module.exports = { createFish, updateFish, deleteFish };
