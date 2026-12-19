const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const buildCart = require("../utils/buildCart");
const { MAX_QTY } = require("../config/constants");

const isValidQuantity = (quantity) => Number.isInteger(quantity) && quantity >= 1 && quantity <= MAX_QTY;
const quantityMessage = "Quantity must be a whole number between 1 and " + MAX_QTY;

const getCart = async (req, res, next) => {
  try {
    const cart = await buildCart(req.user._id);
    res.status(200).json({success: true, message: "Cart fetched", data:{cart}});
  } catch (error) {
    next(error);
  }
};

const addToCart = async (req, res, next) => {
  try {
    const {productId} = req.body;
    const quantity = Number(req.body.quantity);
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({success: false, message: "Invalid product"});
    }
    if (!isValidQuantity(quantity)) {
      return res.status(400).json({success: false, message: quantityMessage});
    }
    const product = await Product.findById(productId).populate("category", "isActive");
    if (!product || !product.isActive || !product.category.isActive) {
      return res.status(400).json({success: false, message: "This product is not available"});
    }
    let cart = await Cart.findOne({user: req.user._id});
    if (!cart) cart = new Cart({user: req.user._id, items:[]});
    const item = cart.items.find((i) => i.product.toString() === productId);
    let newQuantity = item ? item.quantity + quantity : quantity;
    let message = "Added to cart";
    if (newQuantity > MAX_QTY) {
      newQuantity = MAX_QTY;
      message = "Maximum " + MAX_QTY + " units allowed for one product";
    }
    if (newQuantity > product.stock) {
      return res.status(400).json({success: false, message: "Insufficient stock for " + product.name});
    }
    if (item) {
      item.quantity = newQuantity;
    } else {
      cart.items.push({product: productId, quantity: newQuantity});
    }
    await cart.save();
    res.status(200).json({success: true, message, data: { cart: await buildCart(req.user._id)}});
  } catch (error) {
    next(error);
  }
};

const updateCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const quantity = Number(req.body.quantity);
    if (!isValidQuantity(quantity)) {
      return res.status(400).json({success: false, message: quantityMessage});
    }
    const cart = await Cart.findOne({ user: req.user._id });
    const item = cart ? cart.items.find((i) => i.product.toString() === productId) : null;
    if (!item) {
      return res.status(404).json({success: false, message: "Item is not in your cart"});
    }
    const product = await Product.findById(productId).populate("category", "isActive");
    if (!product || !product.isActive || !product.category.isActive) {
      return res.status(400).json({success: false, message: "This product is not available"});
    }
    if (quantity > product.stock) {
      return res.status(400).json({success: false, message: "Insufficient stock for " + product.name});
    }
    item.quantity = quantity;
    await cart.save();
    res.status(200).json({success: true, message: "Cart updated", data: {cart: await buildCart(req.user._id)}});
  } catch (error) {
    next(error);
  }
};

const removeCartItem = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({user: req.user._id});
    if (cart) {
      cart.items = cart.items.filter((i) => i.product.toString() !== req.params.productId);
      await cart.save();
    }
    res.status(200).json({success: true, message: "Item removed", data: { cart: await buildCart(req.user._id)}});
  } catch (error) {
    next(error);
  }
};

const clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({user: req.user._id }, {items:[]});
    res.status(200).json({success: true, message: "Cart cleared", data:{cart: await buildCart(req.user._id)}});
  } catch (error) {
    next(error);
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeCartItem, clearCart };
