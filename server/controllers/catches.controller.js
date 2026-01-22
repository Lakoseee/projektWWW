const Catches = require("../models/catches.model");

async function listCatches(req, res) {
  const fishId = Number(req.params.id);
  if (!Number.isInteger(fishId) || fishId <= 0) {
    return res.status(400).json({ error: { message: "Invalid fish id" } });
  }

    const page = Math.max(1, parseInt(req.query.page || "1", 10));
    const limit = Math.max(1, parseInt(req.query.limit || "5", 10));
    const offset = (page - 1) * limit;


  const rows = await Catches.listByFishId({ fishId, limit, offset });
  res.json({ page, limit, data: rows });
}

async function addCatch(req, res) {
    const fishId = Number(req.params.id);
    if (!Number.isInteger(fishId) || fishId <= 0) {
        return res.status(400).json({ error: { message: "Invalid fish id" } });
    }

    const { length_cm, weight_kg, place, catch_date } = req.body;

    if (!length_cm || !place || !catch_date) {
        return res.status(400).json({ error: { message: "Missing required fields" } });
    }

    const userId = req.user.sub ?? req.user.id ?? 1;

    await Catches.addCatch({
        fishId,
        userId,
        length_cm,
        weight_kg,
        place,
        catch_date,
    });

    res.status(201).json({ message: "Catch added" });
}

module.exports = { listCatches, addCatch };
