const router = require("express").Router();
const { asyncHandler } = require("../middleware/asyncHandler");
const Comments = require("../controllers/comments.controller");
const { auth } = require("../middleware/auth");

router.get("/:catchId/comments", asyncHandler(Comments.listComments));
router.post("/:catchId/comments", auth, asyncHandler(Comments.addComment));

module.exports = router;
