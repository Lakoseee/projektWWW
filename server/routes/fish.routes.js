const router = require("express").Router();
const { asyncHandler } = require("../middleware/asyncHandler");
const Fish = require("../controllers/fish.controller");
const Catches = require("../controllers/catches.controller");
const { auth } = require("../middleware/auth");

router.get("/", asyncHandler(Fish.listFish));
router.get("/:id", asyncHandler(Fish.getFish));

router.get("/:id/catches", asyncHandler(Catches.listCatches));
router.post("/:id/catches", auth, asyncHandler(Catches.addCatch));

module.exports = router;
