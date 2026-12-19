const Review = require("../models/Review");
const Order = require("../models/Order");
const Product = require("../models/Product");
const getPagination = require("../utils/pagination");

const updateProductRating = async (productId) => {
  const result = await Review.aggregate([
    {$match: {product: productId}},
    {$group: {_id: "$product", avg: {$avg: "$rating"}, count: {$sum: 1}}},
  ]);
  const avg = result.length > 0 ? Math.round(result[0].avg * 10) / 10 : 0;
  const count = result.length > 0 ? result[0].count : 0;
  await Product.findByIdAndUpdate(productId, {ratingAvg: avg, ratingCount: count});
};

const hasDelivered = (userId, productId) => {
  return Order.exists({user: userId, status: "delivered", "items.product": productId});
};

const checkReviewInput = (body) => {
  const errors = [];
  if (!Number.isInteger(body.rating) || body.rating < 1 || body.rating > 5) {
    errors.push({field: "rating", message: "Rating must be between 1 and 5"});
  }
  if (body.comment !== undefined && (typeof body.comment !== "string" || body.comment.length > 500)) {
    errors.push({field: "comment", message: "Comment can be max 500 characters"});
  }
  return errors;
};

const addReview = async (req, res, next) => {
  try {
    const errors = checkReviewInput(req.body);
    if (errors.length > 0) {
      return res.status(400).json({success: false, message: errors[0].message, errors});
    }
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({success: false, message: "Product not found"});
    }
    if (!(await hasDelivered(req.user._id, product._id))) {
      return res.status(403).json({success: false, message: "You can review a product only after it is delivered to you"});
    }
    if (await Review.exists({ user: req.user._id, product: product._id })) {
      return res.status(409).json({success: false, message: "You have already reviewed this product"});
    }
    const review = await Review.create({
      user: req.user._id,
      product: product._id,
      rating: req.body.rating,
      comment: req.body.comment,
    });
    await updateProductRating(product._id);
    res.status(201).json({success: true, message: "Review added", data:{review}});
  } catch (error) {
    next(error);
  }
};

const getReviews = async (req, res, next) => {
  try {
    const {page, limit, skip} = getPagination(req.query, 5);
    const filter = {product: req.params.id};
    const total = await Review.countDocuments(filter);
    const reviews = await Review.find(filter)
      .populate("user", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    res.status(200).json({
      success: true,
      message: "Reviews fetched",
      data: { reviews, total, page, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

const canReview = async (req, res, next) => {
  try {
    let data = {canReview: true, reason: "" };
    if (!(await hasDelivered(req.user._id, req.params.id))) {
      data = { canReview: false, reason: "You can review this product after it is delivered to you" };
    } 
    else if (await Review.exists({user: req.user._id, product: req.params.id})) {
      data = {canReview: false, reason: "You have already reviewed this product"};
    }
    res.status(200).json({success: true, message: "Checked", data});
  } catch (error) {
    next(error);
  }
};

const updateReview = async (req, res, next) => {
  try {
    const errors = checkReviewInput(req.body);
    if (errors.length > 0) {
      return res.status(400).json({success: false, message: errors[0].message, errors});
    }
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({success: false, message: "Review not found"});
    }
    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({success: false, message: "You can edit only your own review"});
    }
    review.rating = req.body.rating;
    review.comment = req.body.comment || "";
    await review.save();
    await updateProductRating(review.product);
    res.status(200).json({success: true, message: "Review updated", data:{review}});
  } catch (error) {
    next(error);
  }
};

const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({success: false, message: "Review not found"});
    }
    const isOwner = review.user.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({success: false, message: "You cannot delete this review"});
    }
    await review.deleteOne();
    await updateProductRating(review.product);
    res.status(200).json({success: true, message: "Review deleted", data:{}});
  } catch (error) {
    next(error);
  }
};

module.exports = { addReview, getReviews, canReview, updateReview, deleteReview };
