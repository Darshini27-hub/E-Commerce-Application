const express = require("express");
const { updateReview, deleteReview } = require("../controllers/reviewController");
const { protect } = require("../middleware/auth");
const checkId = require("../middleware/checkId");

const router = express.Router();

router.put("/:id", protect, checkId(), updateReview);
router.delete("/:id", protect, checkId(), deleteReview);

module.exports = router;
