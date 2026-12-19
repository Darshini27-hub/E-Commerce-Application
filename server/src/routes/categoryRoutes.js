const express = require("express");
const { createCategory, getCategories, updateCategory, updateCategoryStatus } = require("../controllers/categoryController");
const { protect, optionalAuth } = require("../middleware/auth");
const authorize = require("../middleware/role");
const checkId = require("../middleware/checkId");

const router = express.Router();

router.get("/", optionalAuth, getCategories);
router.post("/", protect, authorize("admin"), createCategory);
router.put("/:id", protect, authorize("admin"), checkId(), updateCategory);
router.patch("/:id/status", protect, authorize("admin"), checkId(), updateCategoryStatus);

module.exports = router;
