const express = require("express");
const { placeOrder, getMyOrders, getOrder, cancelOrder, getAllOrders, updateOrderStatus, markOrderPaid } = require("../controllers/orderController");
const { protect } = require("../middleware/auth");
const authorize = require("../middleware/role");
const checkId = require("../middleware/checkId");

const router = express.Router();

router.post("/", protect, authorize("customer"), placeOrder);
router.get("/my", protect, authorize("customer"), getMyOrders);
router.get("/", protect, authorize("admin"), getAllOrders);
router.patch("/:id/status", protect, authorize("admin"), checkId(), updateOrderStatus);
router.patch("/:id/pay", protect, authorize("admin"), checkId(), markOrderPaid);
router.get("/:id", protect, checkId(), getOrder);
router.patch("/:id/cancel", protect, checkId(), cancelOrder);

module.exports = router;
