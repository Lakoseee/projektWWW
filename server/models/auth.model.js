const { getPool } = require("../db/pool");

async function findUserByEmail(email) {
  const [rows] = await getPool().query(
    "SELECT id, email, password_hash, role, display_name FROM users WHERE email = ?",
    [email]
  );
  return rows[0] || null;
}

async function existsByEmail(email) {
  const [rows] = await getPool().query("SELECT id FROM users WHERE email = ?", [email]);
  return rows.length > 0;
}

async function createUser({ email, passwordHash, display_name }) {
  await getPool().query(
    `
    INSERT INTO users (email, password_hash, display_name, role, created_at, updated_at)
    VALUES (?, ?, ?, 'user', NOW(), NOW())
    `,
    [email, passwordHash, display_name]
  );
}

module.exports = { findUserByEmail, existsByEmail, createUser };
