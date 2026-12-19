const express = require("express");
const { createCoupon, getCoupons, updateCoupon, updateCouponStatus, validateCoupon, getAvailableCoupons } = require("../controllers/couponController");
const { protect } = require("../middleware/auth");
const authorize = require("../middleware/role");
const checkId = require("../middleware/checkId");

const router = express.Router();

router.get("/available", protect, authorize("customer"), getAvailableCoupons);
router.post("/validate", protect, authorize("customer"), validateCoupon);
router.get("/", protect, authorize("admin"), getCoupons);
router.post("/", protect, authorize("admin"), createCoupon);
router.put("/:id", protect, authorize("admin"), checkId(), updateCoupon);
router.patch("/:id/status", protect, authorize("admin"), checkId(), updateCouponStatus);

module.exports = router;
