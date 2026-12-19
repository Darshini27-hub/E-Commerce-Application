const Coupon = require("../models/Coupon");
const buildCart = require("../utils/buildCart");
const calculateOrderTotals = require("../utils/calculateOrderTotals");
const getCouponError = require("../utils/couponCheck");
const logAdminAction = require("../utils/auditLog");
const { isText, isValidDateText } = require("../utils/validators");

const endOfDayIST = (dateText) => new Date(dateText + "T23:59:59.999+05:30");

const checkCouponInput = (body) => {
  const errors = [];
  if (!isText(body.code)) 
    errors.push({field: "code", message: "Coupon code is required"});
  if (body.discountType !== "percentage" && body.discountType !== "flat") {
    errors.push({field: "discountType", message: "Choose percentage or flat"});
  }
  if (typeof body.value !== "number" || body.value < 0) {
    errors.push({field: "value", message: "Value must be 0 or more"});
  } 
  else if (body.discountType === "percentage" && body.value > 100) {
    errors.push({field: "value", message: "Percentage cannot be more than 100"});
  }
  if (body.minOrderValue !== undefined && (typeof body.minOrderValue !== "number" || body.minOrderValue < 0)) {
    errors.push({field: "minOrderValue", message: "Minimum order must be 0 or more"});
  }
  if (body.maxDiscount !== undefined && (typeof body.maxDiscount !== "number" || body.maxDiscount < 0)) {
    errors.push({field: "maxDiscount", message: "Max discount must be 0 or more"});
  }
  if (!isValidDateText(body.expiryDate)) errors.push({ field: "expiryDate", message: "Enter a valid expiry date" });
  if (!Number.isInteger(body.usageLimit) || body.usageLimit < 1) {
    errors.push({field: "usageLimit", message: "Usage limit must be at least 1"});
  }
  return errors;
};

const createCoupon = async (req, res, next) => {
  try {
    const errors = checkCouponInput(req.body);
    if (errors.length > 0) {
      return res.status(400).json({success: false, message: errors[0].message, errors});
    }
    const b = req.body;
    const coupon = await Coupon.create({
      code: b.code,
      discountType: b.discountType,
      value: b.value,
      minOrderValue: b.minOrderValue || 0,
      maxDiscount: b.maxDiscount || 0,
      expiryDate: endOfDayIST(b.expiryDate),
      usageLimit: b.usageLimit,
    });
    await logAdminAction(req.user._id, "create coupon", "Coupon", coupon._id, coupon.code);
    res.status(201).json({success: true, message: "Coupon created", data:{coupon}});
  } catch (error) {
    next(error);
  }
};

const getCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({createdAt: -1});
    const list = coupons.map((c) => {
      return { ...c.toObject(), usedCount: c.usedBy.length, usedBy: undefined };
    });

    res.status(200).json({ success: true, message: "Coupons fetched", data: { coupons: list } });
  } catch (error) {
    next(error);
  }
};

const updateCoupon = async (req, res, next) => {
  try {
    const errors = checkCouponInput(req.body);
    if (errors.length > 0) {
      return res.status(400).json({success: false, message: errors[0].message, errors});
    }
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return res.status(404).json({success: false, message: "Coupon not found"});
    }
    const b = req.body;
    coupon.code = b.code;
    coupon.discountType = b.discountType;
    coupon.value = b.value;
    coupon.minOrderValue = b.minOrderValue || 0;
    coupon.maxDiscount = b.maxDiscount || 0;
    coupon.expiryDate = endOfDayIST(b.expiryDate);
    coupon.usageLimit = b.usageLimit;
    await coupon.save();
    await logAdminAction(req.user._id, "update coupon", "Coupon", coupon._id, coupon.code);
    res.status(200).json({ success: true, message: "Coupon updated", data: { coupon } });
  } catch (error) {
    next(error);
  }
};

const updateCouponStatus = async (req, res, next) => {
  try {
    if (typeof req.body.isActive !== "boolean") {
      return res.status(400).json({success: false, message: "isActive must be true or false"});
    }
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return res.status(404).json({success: false, message: "Coupon not found"});
    }
    coupon.isActive = req.body.isActive;
    await coupon.save();
    await logAdminAction(req.user._id, coupon.isActive ? "activate coupon" : "deactivate coupon", "Coupon", coupon._id, coupon.code);
    res.status(200).json({
      success: true,
      message: coupon.isActive ? "Coupon activated" : "Coupon deactivated",
      data: { coupon },
    });
  } catch (error) {
    next(error);
  }
};

const getAvailableCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find({
      isActive: true,
      expiryDate: { $gt: new Date() },
      usedBy: { $ne: req.user._id },
      $expr: { $lt: [{ $size: "$usedBy" }, "$usageLimit"] },
    }).sort({ createdAt: -1 });
    const list = coupons.map((c) => {
      return {
        _id: c._id,
        code: c.code,
        discountType: c.discountType,
        value: c.value,
        minOrderValue: c.minOrderValue,
        maxDiscount: c.maxDiscount,
        expiryDate: c.expiryDate,
      };
    });

    res.status(200).json({ success: true, message: "Coupons fetched", data: { coupons: list } });
  } catch (error) {
    next(error);
  }
};

const validateCoupon = async (req, res, next) => {
  try {
    if (!isText(req.body.code)) {
      return res.status(400).json({success: false, message: "Enter a coupon code"});
    }
    const cart = await buildCart(req.user._id);
    if (cart.items.length === 0) {
      return res.status(400).json({success: false, message: "Your cart is empty"});
    }
    const coupon = await Coupon.findOne({ code: req.body.code.toUpperCase().trim()});
    const couponError = getCouponError(coupon, cart.subtotal, req.user._id);
    if (couponError) {
      return res.status(400).json({success: false, message: couponError});
    }
    const items = cart.items.map((i) => ({ price: i.product.price, quantity: i.quantity}));
    const totals = calculateOrderTotals(items, coupon);
    res.status(200).json({success: true, message: "Coupon applied", data: { code: coupon.code, totals}});
  } catch (error) {
    next(error);
  }
};

module.exports = { createCoupon, getCoupons, updateCoupon, updateCouponStatus, validateCoupon, getAvailableCoupons };
