const router = require("express").Router();
const { asyncHandler } = require("../middleware/asyncHandler");
const Admin = require("../controllers/admin.controller");
const { auth, requireAdmin } = require("../middleware/auth");

router.post("/fish", auth, requireAdmin, asyncHandler(Admin.createFish));
router.patch("/fish/:id", auth, requireAdmin, asyncHandler(Admin.updateFish));
router.delete("/fish/:id", auth, requireAdmin, asyncHandler(Admin.deleteFish));

module.exports = router;
