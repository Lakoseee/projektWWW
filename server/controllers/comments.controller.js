const Comments = require("../models/comments.model");
const Catches = require("../models/catches.model");

async function listComments(req, res) {
  const catchId = Number(req.params.catchId);
  if (!Number.isInteger(catchId) || catchId <= 0) {
    return res.status(400).json({ error: { message: "Invalid catch ID" } });
  }

  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 5;
  const offset = (page - 1) * limit;

  const rows = await Comments.listByCatchId({ catchId, limit, offset });
  res.json({ page, limit, data: rows });
}

async function addComment(req, res) {
  const catchId = Number(req.params.catchId);
  if (!Number.isInteger(catchId) || catchId <= 0) {
    return res.status(400).json({ error: { message: "Invalid catch ID" } });
  }

  const { body } = req.body;
  if (!body || typeof body !== "string" || body.trim().length < 2) {
    return res.status(400).json({
      error: { message: "Comment body is required (min 2 characters)" },
    });
  }

  const exists = await Catches.catchExists(catchId);
  if (!exists) return res.status(404).json({ error: { message: "Catch not found" } });

  await Comments.addComment({ catchId, userId: req.user.sub, body: body.trim() });
  res.status(201).json({ message: "Comment added" });
}

async function deleteComment(req, res) {
  const commentId = Number(req.params.commentId);
  if (!Number.isInteger(commentId) || commentId <= 0) {
    return res.status(400).json({ error: { message: "Invalid comment id" } });
  }

  const comment = await Comments.getCommentOwner(commentId);
  if (!comment) return res.status(404).json({ error: { message: "Comment not found" } });

  const isOwner = comment.user_id === req.user.sub;
  const isAdmin = req.user.role === "admin";

  if (!isOwner && !isAdmin) {
    return res.status(403).json({ error: { message: "Not allowed" } });
  }

  await Comments.deleteComment(commentId);
  res.status(204).send();
}

module.exports = { listComments, addComment, deleteComment };
