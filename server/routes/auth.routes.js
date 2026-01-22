const router = require("express").Router();
const { asyncHandler } = require("../middleware/asyncHandler");
const Auth = require("../controllers/auth.controller");
const { auth } = require("../middleware/auth");

router.get("/me", auth, Auth.me);
router.post("/register", asyncHandler(Auth.register));
router.post("/login", asyncHandler(Auth.login));
router.post("/logout", Auth.logout);

module.exports = router;
