const router = require("express").Router();
const { asyncHandler } = require("../middleware/asyncHandler");
const Health = require("../controllers/health.controller");

router.get("/", asyncHandler(Health.health));

module.exports = router;
