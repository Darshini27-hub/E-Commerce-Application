const express = require("express");
const { createProduct, getProducts, getBrands, getProduct, updateProduct, updateProductStatus, updateStock } = require("../controllers/productController");
const { addReview, getReviews, canReview } = require("../controllers/reviewController");
const { protect, optionalAuth } = require("../middleware/auth");
const authorize = require("../middleware/role");
const checkId = require("../middleware/checkId");

const router = express.Router();

router.get("/", optionalAuth, getProducts);
router.get("/brands", getBrands); // keep this above "/:id"
router.get("/:id", optionalAuth, checkId(), getProduct);
router.get("/:id/reviews", checkId(), getReviews);
router.get("/:id/can-review", protect, authorize("customer"), checkId(), canReview);
router.post("/:id/reviews", protect, authorize("customer"), checkId(), addReview);
router.post("/", protect, authorize("admin"), createProduct);
router.put("/:id", protect, authorize("admin"), checkId(), updateProduct);
router.patch("/:id/status", protect, authorize("admin"), checkId(), updateProductStatus);
router.patch("/:id/stock", protect, authorize("admin"), checkId(), updateStock);

module.exports = router;
