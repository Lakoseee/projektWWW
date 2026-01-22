const { getPool } = require("../db/pool");

async function listByFishId({ fishId, limit, offset }) {
  const [rows] = await getPool().query(
    `
    SELECT
      c.id,
      c.length_cm,
      c.weight_kg,
      c.place,
      c.catch_date,
      c.created_at,
      u.display_name AS author
    FROM catches c
    JOIN users u ON u.id = c.user_id
    WHERE c.fish_id = ?
    ORDER BY c.catch_date DESC
    LIMIT ? OFFSET ?
    `,
    [fishId, limit, offset]
  );
  return rows;
}

async function addCatch({ fishId, userId, length_cm, weight_kg, place, catch_date }) {
  await getPool().query(
    `
    INSERT INTO catches
      (fish_id, user_id, length_cm, weight_kg, place, catch_date, created_at)
    VALUES (?, ?, ?, ?, ?, ?, NOW())
    `,
    [fishId, userId, length_cm, weight_kg ?? null, place, catch_date]
  );
}

async function catchExists(catchId) {
  const [rows] = await getPool().query("SELECT id FROM catches WHERE id = ?", [catchId]);
  return rows.length > 0;
}

module.exports = { listByFishId, addCatch, catchExists };
