const router = require("express").Router();
const { asyncHandler } = require("../middleware/asyncHandler");
const Comments = require("../controllers/comments.controller");
const { auth } = require("../middleware/auth");

router.delete("/:commentId", auth, asyncHandler(Comments.deleteComment));

module.exports = router;
