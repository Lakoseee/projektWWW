const { getPool } = require("../db/pool");

async function getAll() {
  const [rows] = await getPool().query(
    "SELECT id, common_name, latin_name, environment, type, image_url FROM fish ORDER BY common_name ASC"
  );
  return rows;
}

async function getById(id) {
  const [rows] = await getPool().query(
    `
    SELECT
      id, common_name, latin_name, environment, type, image_url,
      max_length_cm, max_weight_kg, description, occurrence, curiosities,
      created_by, created_at, updated_at
    FROM fish
    WHERE id = ?
    `,
    [id]
  );
  return rows[0] || null;
}

async function createFish(data) {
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
    created_by,
  } = data;

  await getPool().query(
    `
    INSERT INTO fish
    (common_name, latin_name, environment, type, max_length_cm, max_weight_kg,
     description, occurrence, curiosities, image_url, created_by, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
    `,
    [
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
      created_by,
    ]
  );
}

async function updateFish(id, patch) {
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
  } = patch;

  const [result] = await getPool().query(
    `
    UPDATE fish
    SET
      common_name = COALESCE(?, common_name),
      latin_name = COALESCE(?, latin_name),
      environment = COALESCE(?, environment),
      type = COALESCE(?, type),
      max_length_cm = COALESCE(?, max_length_cm),
      max_weight_kg = COALESCE(?, max_weight_kg),
      description = COALESCE(?, description),
      occurrence = COALESCE(?, occurrence),
      curiosities = COALESCE(?, curiosities),
      image_url = COALESCE(?, image_url),
      updated_at = NOW()
    WHERE id = ?
    `,
    [
      common_name ?? null,
      latin_name ?? null,
      environment ?? null,
      type ?? null,
      max_length_cm ?? null,
      max_weight_kg ?? null,
      description ?? null,
      occurrence ?? null,
      curiosities ?? null,
      image_url ?? null,
      id,
    ]
  );

  return result.affectedRows;
}

async function deleteFish(id) {
  const [result] = await getPool().query("DELETE FROM fish WHERE id = ?", [id]);
  return result.affectedRows;
}

module.exports = { getAll, getById, createFish, updateFish, deleteFish };
