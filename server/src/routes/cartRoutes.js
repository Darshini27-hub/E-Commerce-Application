const express = require("express");
const { getCart, addToCart, updateCartItem, removeCartItem, clearCart } = require("../controllers/cartController");
const { protect } = require("../middleware/auth");
const authorize = require("../middleware/role");
const checkId = require("../middleware/checkId");

const router = express.Router();

router.use(protect, authorize("customer"));
router.get("/", getCart);
router.post("/items", addToCart);
router.put("/items/:productId", checkId("productId"), updateCartItem);
router.delete("/items/:productId", checkId("productId"), removeCartItem);
router.delete("/", clearCart);

module.exports = router;
