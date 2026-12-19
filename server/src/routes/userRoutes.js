const express = require("express");
const { getUsers, getUser, updateUserStatus } = require("../controllers/userController");
const { protect } = require("../middleware/auth");
const authorize = require("../middleware/role");
const checkId = require("../middleware/checkId");

const router = express.Router();

router.use(protect, authorize("admin"));
router.get("/", getUsers);
router.get("/:id", checkId(), getUser);
router.patch("/:id/status", checkId(), updateUserStatus);

module.exports = router;
