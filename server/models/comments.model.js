const { getPool } = require("../db/pool");

async function listByCatchId({ catchId, limit, offset }) {
  const [rows] = await getPool().query(
    `
    SELECT
      cc.id,
      cc.body,
      cc.created_at,
      u.display_name AS author
    FROM catch_comments cc
    JOIN users u ON u.id = cc.user_id
    WHERE cc.catch_id = ?
    ORDER BY cc.created_at DESC
    LIMIT ? OFFSET ?
    `,
    [catchId, limit, offset]
  );
  return rows;
}

async function addComment({ catchId, userId, body }) {
  await getPool().query(
    `
    INSERT INTO catch_comments (catch_id, user_id, body, created_at)
    VALUES (?, ?, ?, NOW())
    `,
    [catchId, userId, body]
  );
}

async function getCommentOwner(commentId) {
  const [rows] = await getPool().query(
    "SELECT id, user_id FROM catch_comments WHERE id = ?",
    [commentId]
  );
  return rows[0] || null;
}

async function deleteComment(commentId) {
  await getPool().query("DELETE FROM catch_comments WHERE id = ?", [commentId]);
}

module.exports = { listByCatchId, addComment, getCommentOwner, deleteComment };
