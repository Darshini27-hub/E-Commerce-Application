const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");
const escapeRegex = require("../utils/escapeRegex");
const getPagination = require("../utils/pagination");
const logAdminAction = require("../utils/auditLog");
const calculateOrderTotals = require("../utils/calculateOrderTotals");
const getCouponError = require("../utils/couponCheck");
const generateOrderNumber = require("../utils/generateOrderNumber");
const { canMove } = require("../utils/orderStatusFlow");
const { isText, isValidPhone, isValidPincode } = require("../utils/validators");

const restoreStock = async (items) => {
  for (const item of items) {
    await Product.updateOne({_id: item.product}, { $inc: {stock: item.quantity}});
  }
};

const checkOrderInput = (body) => {
  const errors = [];
  const a = body.shippingAddress || {};
  if (!isText(a.fullName)) 
    errors.push({field: "shippingAddress.fullName", message: "Full name is required"});
  if (!isValidPhone(a.phone)) 
    errors.push({field: "shippingAddress.phone", message: "Enter a valid 10 digit mobile number"});
  if (!isText(a.line1)) 
    errors.push({field: "shippingAddress.line1", message: "Address is required"});
  if (!isText(a.city)) 
    errors.push({field: "shippingAddress.city", message: "City is required"});
  if (!isText(a.state)) 
    errors.push({field: "shippingAddress.state", message: "State is required"});
  if (!isValidPincode(a.pincode)) 
    errors.push({field: "shippingAddress.pincode", message: "Pincode must be 6 digits"});
  if (body.paymentMethod !== "cod" && body.paymentMethod !== "mock_online") {
    errors.push({field: "paymentMethod", message: "Choose a payment method"});
  }
  return errors;
};

const placeOrder = async (req, res, next) => {
  const deducted = [];
  let couponUsed = null;
  let takenCartItems = null;
  const undoEverything = async () => {
    await restoreStock(deducted);
    if (couponUsed) {
      await Coupon.updateOne({_id: couponUsed._id}, {$pull: {usedBy: req.user._id}});
    }
    if (takenCartItems) {
      await Cart.updateOne({user: req.user._id}, {items: takenCartItems});
    }
  };

  try {
    const errors = checkOrderInput(req.body);
    if (errors.length > 0) {
      return res.status(400).json({success: false, message: errors[0].message, errors});
    }
    const {paymentMethod, couponCode, simulatePaymentFailure} = req.body;
    const a = req.body.shippingAddress;
    const shippingAddress = {
      fullName: a.fullName.trim(), phone: a.phone, line1: a.line1.trim(),
      city: a.city.trim(), state: a.state.trim(), pincode: a.pincode,
    };

    const cart = await Cart.findOne({ user: req.user._id }).populate({
      path: "items.product",
      populate: { path: "category" },
    });
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({success: false, message: "Your cart is empty"});
    }

    const orderItems = [];
    for (const item of cart.items) {
      const p = item.product;
      if (!p || !p.isActive || !p.category || !p.category.isActive) {
        const name = p ? p.name : "A product";
        return res.status(400).json({success: false, message: name + " is not available. Please remove it from your cart"});
      }
      if (p.stock < item.quantity) {
        return res.status(400).json({success: false, message: "Insufficient stock for " + p.name});
      }
      orderItems.push({product: p._id, name: p.name, price: p.price, image: p.images[0], quantity: item.quantity});
    }

    let coupon = null;
    if (couponCode) {
      const base = calculateOrderTotals(orderItems, null);
      coupon = await Coupon.findOne({code: String(couponCode).toUpperCase().trim()});
      const couponError = getCouponError(coupon, base.itemsTotal, req.user._id);
      if (couponError) {
        return res.status(400).json({success: false, message: couponError});
      }
    }
    const totals = calculateOrderTotals(orderItems, coupon);

    if (paymentMethod === "mock_online" && simulatePaymentFailure === true) {
      return res.status(400).json({success: false, message: "Payment failed. Please try again or choose Cash on Delivery"});
    }

    const oldCart = await Cart.findOneAndUpdate(
      {user: req.user._id, "items.0": {$exists: true}},
      {items: []}
    );
    if (!oldCart) {
      return res.status(400).json({success: false, message: "Your cart is empty or this order is already being placed"});
    }
    takenCartItems = oldCart.items.map((i) => ({product: i.product, quantity: i.quantity}));

    for (const item of orderItems) {
      const updated = await Product.findOneAndUpdate(
        {_id: item.product, isActive: true, stock: {$gte: item.quantity}},
        {$inc: {stock: -item.quantity}}
      );
      if (!updated) {
        await undoEverything();
        return res.status(400).json({success: false, message: "Insufficient stock for " + item.name});
      }
      deducted.push(item);
    }

    if (coupon) {
      const usedNow = await Coupon.findOneAndUpdate(
        {
          _id: coupon._id,
          isActive: true,
          expiryDate: {$gt: new Date()},
          usedBy: {$ne: req.user._id },
          $expr: {$lt: [{$size: "$usedBy"}, "$usageLimit"]},
        },
        {$addToSet: {usedBy: req.user._id}}
      );
      if (!usedNow) {
        await undoEverything();
        return res.status(400).json({success: false, message: "This coupon can no longer be used"});
      }
      couponUsed = coupon;
    }

    const isPaid = paymentMethod === "mock_online";
    const order = await Order.create({
      orderNumber: await generateOrderNumber(),
      user: req.user._id,
      items: orderItems,
      shippingAddress: shippingAddress,
      paymentMethod: paymentMethod,
      paymentStatus: isPaid ? "paid" : "pending",
      paidAt: isPaid ? new Date() : undefined,
      itemsTotal: totals.itemsTotal,
      discount: totals.discount,
      tax: totals.tax,
      taxRate: totals.taxRate,
      shippingFee: totals.shippingFee,
      grandTotal: totals.grandTotal,
      coupon: coupon ? coupon._id : undefined,
      couponCode: coupon ? coupon.code : undefined,
      status: "pending",
      statusHistory: [{status: "pending", changedBy: req.user._id, note: "Order placed"}],
    });

    res.status(201).json({success: true, message: "Order placed", data: {order}});
  } catch (error) {
    await undoEverything();
    next(error);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const {page, limit, skip} = getPagination(req.query, 10);
    const filter = {user: req.user._id};
    if (req.query.status) filter.status = req.query.status;
    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit);
    res.status(200).json({
      success: true,
      message: "Orders fetched",
      data: {orders, total, page, pages: Math.ceil(total / limit)},
    });
  } catch (error) {
    next(error);
  }
};

const getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate("user", "name email phone");
    if (!order) {
      return res.status(404).json({success: false, message: "Order not found"});
    }
    const isOwner = order.user._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({success: false, message: "You cannot see this order"});
    }
    res.status(200).json({success: true, message: "Order fetched", data: {order}});
  } catch (error) {
    next(error);
  }
};

const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({success: false, message: "Order not found"});
    }
    const isOwner = order.user.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({success: false, message: "You cannot cancel this order"});
    }
    const reason = typeof req.body.reason === "string" ? req.body.reason.slice(0, 200) : "";
    const cancelled = await Order.findOneAndUpdate(
      {_id: order._id, status: {$in: ["pending", "confirmed"]}},
      {
        status: "cancelled",
        cancelledAt: new Date(),
        cancelReason: reason,
        $push: {statusHistory: {status: "cancelled", changedBy: req.user._id, note: reason || "Cancelled"}},
      },
      { new: true }
    );
    if (!cancelled) {
      return res.status(400).json({success: false, message: "Only pending or confirmed orders can be cancelled"});
    }

    await restoreStock(cancelled.items);
    if (cancelled.coupon) {
      await Coupon.updateOne({_id: cancelled.coupon}, {$pull: {usedBy: cancelled.user}});
    }
    if (cancelled.paymentStatus === "paid") {
      cancelled.paymentStatus = "refunded";
      await cancelled.save();
    }
    if (req.user.role === "admin") {
      await logAdminAction(req.user._id, "cancel order", "Order", cancelled._id, cancelled.orderNumber);
    }
    res.status(200).json({success: true, message: "Order cancelled", data: {order: cancelled}});
  } catch (error) {
    next(error);
  }
};

const getAllOrders = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query, 10);
    const filter = {};
    if (req.query.status) 
      filter.status = req.query.status;
    if (req.query.search) {
      filter.orderNumber = new RegExp(escapeRegex(req.query.search), "i");
    }
    if (req.query.from || req.query.to) {
      filter.createdAt = {};
      if (req.query.from) 
        filter.createdAt.$gte = new Date(req.query.from + "T00:00:00+05:30");
      if (req.query.to) 
        filter.createdAt.$lte = new Date(req.query.to + "T23:59:59.999+05:30");
    }
    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    res.status(200).json({
      success: true,
      message: "Orders fetched",
      data: { orders, total, page, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, trackingNumber } = req.body;
    if (!["confirmed", "shipped", "delivered", "cancelled"].includes(status)) {
      return res.status(400).json({success: false, message: "Invalid status"});
    }
    if (status === "cancelled") {
      return res.status(400).json({success: false, message: "Use the cancel button to cancel an order"});
    }
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({success: false, message: "Order not found"});
    }
    if (!canMove(order.status, status)) {
      return res.status(400).json({success: false, message: "Invalid status change from " + order.status + " to " + status});
    }
    const changes = {
      status: status,
      $push: {statusHistory: {status: status, changedBy: req.user._id, note: "Status updated by admin"}},
    };
    if (status === "shipped" && typeof trackingNumber === "string" && trackingNumber.trim() !== "") {
      changes.trackingNumber = trackingNumber.trim();
    }
    if (status === "delivered") 
      changes.deliveredAt = new Date();
    const updated = await Order.findOneAndUpdate({ _id: order._id, status: order.status }, changes, { new: true });
    if (!updated) {
      return res.status(409).json({success: false, message: "Order was changed by someone else. Please refresh"});
    }
    await logAdminAction(req.user._id, "order " + status, "Order", updated._id, updated.orderNumber);
    res.status(200).json({success: true, message: "Order status updated", data: {order: updated}});
  } catch (error) {
    next(error);
  }
};

const markOrderPaid = async (req, res, next) => {
  try {
    const order = await Order.findOneAndUpdate(
      {_id: req.params.id, paymentMethod: "cod", status: "delivered", paymentStatus: "pending"},
      {paymentStatus: "paid", paidAt: new Date()},
      { new: true }
    );
    if (!order) {
      return res.status(400).json({success: false, message: "Only a delivered COD order with pending payment can be marked as paid"});
    }
    await logAdminAction(req.user._id, "mark paid", "Order", order._id, order.orderNumber);
    res.status(200).json({success: true, message: "Order marked as paid", data: {order}});
  } catch (error) {
    next(error);
  }
};

module.exports = { placeOrder, getMyOrders, getOrder, cancelOrder, getAllOrders, updateOrderStatus, markOrderPaid };