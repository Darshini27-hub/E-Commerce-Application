const mongoose = require("mongoose");
const Product = require("../models/Product");
const Category = require("../models/Category");
const StockLog = require("../models/StockLog");
const escapeRegex = require("../utils/escapeRegex");
const getPagination = require("../utils/pagination");
const logAdminAction = require("../utils/auditLog");
const { isText, isValidUrl } = require("../utils/validators");

const checkProductInput = (body, isCreate) => {
  const errors = [];
  const sent = (field) => isCreate || body[field] !== undefined;

  if (sent("name") && !isText(body.name)) 
    errors.push({field: "name", message: "Product name is required"});
  if (sent("description") && !isText(body.description)) 
    errors.push({field: "description", message: "Description is required"});
  if (sent("price") && (typeof body.price !== "number" || body.price < 0)) 
    errors.push({field: "price", message: "Price must be 0 or more"});
  if (body.mrp !== undefined && body.mrp !== "" && (typeof body.mrp !== "number" || body.mrp < 0)) 
    errors.push({field: "mrp", message: "MRP must be 0 or more"});
  if (sent("category") && !mongoose.isValidObjectId(body.category)) 
    errors.push({field: "category", message: "Select a valid category"});
  if (isCreate && (!Number.isInteger(body.stock) || body.stock < 0)) 
    errors.push({field: "stock", message: "Stock must be a whole number, 0 or more"});
  if (sent("images")) {
    if (!Array.isArray(body.images) || body.images.length === 0) {
      errors.push({field: "images", message: "Add at least one image URL"});
    } 
    else if (!body.images.every((url) => typeof url === "string" && isValidUrl(url))) {
      errors.push({field: "images", message: "Each image must be a valid URL"});
    }
  }
  return errors;
};

const createProduct = async (req, res, next) => {
  try {
    const errors = checkProductInput(req.body, true);
    if (errors.length > 0) {
      return res.status(400).json({success: false, message: errors[0].message, errors});
    }
    const category = await Category.findById(req.body.category);
    if (!category) {
      return res.status(404).json({success: false, message: "Category not found"});
    }
    const product = await Product.create({
      name: req.body.name.trim(),
      sku: req.body.sku,
      description: req.body.description,
      price: req.body.price,
      mrp: req.body.mrp || 0,
      category: req.body.category,
      brand: req.body.brand,
      images: req.body.images,
      stock: req.body.stock,
      isFeatured: req.body.isFeatured === true,
    });
    await logAdminAction(req.user._id, "create product", "Product", product._id, product.name);
    res.status(201).json({success: true, message: "Product created", data: {product}});
  } catch (error) {
    next(error);
  }
};

const getProducts = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query, 12);
    const isAdmin = req.user && req.user.role === "admin";
    const filter = {};
    if (isAdmin && req.query.includeInactive === "true") {
      if (req.query.category) 
        filter.category = req.query.category;
    } 
    else {
      filter.isActive = true;
      const activeCategories = await Category.find({isActive: true}).select("_id");
      const activeIds = activeCategories.map((c) => c._id.toString());
      if (req.query.category) {
        if (!activeIds.includes(req.query.category)) {
          return res.status(200).json({success: true, message: "Products fetched", data: {products: [], total: 0, page, pages: 0}});
        }
        filter.category = req.query.category;
      }
      else {
        filter.category = {$in: activeIds};
      }
    }
    if (req.query.search) {
      filter.name = new RegExp(escapeRegex(req.query.search), "i");
    }
    if (req.query.brand) {
      filter.brand = new RegExp("^" + escapeRegex(req.query.brand) + "$", "i");
    }
    if (req.query.featured === "true") {
      filter.isFeatured = true;
    }
    if (req.query.minPrice || req.query.maxPrice) {
      filter.price = {};
      if (req.query.minPrice) 
        filter.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) 
        filter.price.$lte = Number(req.query.maxPrice);
    }
    if (req.query.inStock === "true") {
      filter.stock = {$gt: 0};
    }
    let sort = { createdAt: -1 };
    if (req.query.sort === "price_asc") sort = {price: 1};
    if (req.query.sort === "price_desc") sort = {price: -1};
    if (req.query.sort === "rating") sort = {ratingAvg: -1, ratingCount: -1};
    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .populate("category", "name isActive")
      .sort(sort)
      .skip(skip)
      .limit(limit);
    res.status(200).json({
      success: true,
      message: "Products fetched",
      data: {products, total, page, pages: Math.ceil(total / limit)},
    });
  } catch (error) {
    next(error);
  }
};

const getBrands = async (req, res, next) => {
  try {
    const brands = await Product.distinct("brand", {isActive: true, brand: {$ne: "" }});
    res.status(200).json({success: true, message: "Brands fetched", data: {brands: brands.sort()}});
  } catch (error) {
    next(error);
  }
};

const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate("category", "name isActive");
    if (!product) {
      return res.status(404).json({success: false, message: "Product not found"});
    }
    const isAdmin = req.user && req.user.role === "admin";
    if (!isAdmin && (!product.isActive || !product.category || !product.category.isActive)) {
      return res.status(404).json({success: false, message: "Product not found"});
    }
    res.status(200).json({success: true, message: "Product fetched", data: {product}});
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const errors = checkProductInput(req.body, false);
    if (errors.length > 0) {
      return res.status(400).json({success: false, message: errors[0].message, errors});
    }
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({success: false, message: "Product not found"});
    }
    if (req.body.category) {
      const category = await Category.findById(req.body.category);
      if (!category) {
        return res.status(404).json({success: false, message: "Category not found"});
      }
    }
    const fields = ["name", "sku", "description", "price", "mrp", "category", "brand", "images", "isFeatured"];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) product[field] = req.body[field];
    });
    await product.save();
    await logAdminAction(req.user._id, "update product", "Product", product._id, product.name);
    res.status(200).json({success: true, message: "Product updated", data: {product}});
  } catch (error) {
    next(error);
  }
};

const updateProductStatus = async (req, res, next) => {
  try {
    if (typeof req.body.isActive !== "boolean") {
      return res.status(400).json({success: false, message: "isActive must be true or false"});
    }
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({success: false, message: "Product not found"});
    }
    product.isActive = req.body.isActive;
    await product.save();
    await logAdminAction(req.user._id, product.isActive ? "activate product" : "deactivate product", "Product", product._id, product.name);
    res.status(200).json({
      success: true,
      message: product.isActive ? "Product activated" : "Product deactivated",
      data: { product },
    });
  } catch (error) {
    next(error);
  }
};

const updateStock = async (req, res, next) => {
  try {
    const { stock, adjust, reason } = req.body;
    const hasStock = stock !== undefined;
    const hasAdjust = adjust !== undefined;
    if (hasStock === hasAdjust) {
      return res.status(400).json({success: false, message: "Send either stock or adjust"});
    }
    if (hasStock && (!Number.isInteger(stock) || stock < 0)) {
      return res.status(400).json({success: false, message: "Stock must be a whole number, 0 or more"});
    }
    if (hasAdjust && !Number.isInteger(adjust)) {
      return res.status(400).json({success: false, message: "Adjust must be a whole number"});
    }
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({success: false, message: "Product not found"});
    }
    const oldStock = product.stock;
    let updated;
    if (hasStock) {
      updated = await Product.findByIdAndUpdate(product._id, {stock: stock}, {new: true});
    } 
    else {
      updated = await Product.findOneAndUpdate(
        {_id: product._id, stock: {$gte: -adjust}},
        {$inc: {stock: adjust}},
        {new: true }
      );
      if (!updated) {
        return res.status(400).json({success: false, message: "Stock cannot go below 0"});
      }
    }
    await StockLog.create({
      product: product._id,
      admin: req.user._id,
      oldStock: oldStock,
      newStock: updated.stock,
      reason: reason || "",
    });
    await logAdminAction(req.user._id, "change stock", "Product", product._id, oldStock + " -> " + updated.stock);

    res.status(200).json({success: true, message: "Stock updated", data: {product: updated}});
  } catch (error) {
    next(error);
  }
};

module.exports = { createProduct, getProducts, getBrands, getProduct, updateProduct, updateProductStatus, updateStock };
