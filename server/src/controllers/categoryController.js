const Category = require("../models/Category");
const { isText } = require("../utils/validators");
const logAdminAction = require("../utils/auditLog");

const createCategory = async (req, res, next) => {
  try {
    const {name, description} = req.body;
    if (!isText(name)) {
      return res.status(400).json({success: false, message: "Category name is required", errors: [{field: "name", message: "Category name is required"}]});
    }
    const category = await Category.create({name: name.trim(), description});
    await logAdminAction(req.user._id, "create category", "Category", category._id, category.name);
    res.status(201).json({success: true, message: "Category created", data:{category}});
  } catch (error) {
    next(error);
  }
};

const getCategories = async (req, res, next) => {
  try {
    const filter = {};
    const isAdmin = req.user && req.user.role === "admin";
    if (!isAdmin) filter.isActive = true;

    const categories = await Category.find(filter).sort({ name: 1 });
    res.status(200).json({success: true, message: "Categories fetched", data:{categories}});
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!isText(name)) {
      return res.status(400).json({success: false, message: "Category name is required", errors:[{field: "name", message: "Category name is required"}]});
    }
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({success: false, message: "Category not found"});
    }
    category.name = name.trim();
    category.description = description || "";
    await category.save();
    await logAdminAction(req.user._id, "update category", "Category", category._id, category.name);
    res.status(200).json({success: true, message: "Category updated", data:{category}});
  } catch (error) {
    next(error);
  }
};

const updateCategoryStatus = async (req, res, next) => {
  try {
    if (typeof req.body.isActive !== "boolean") {
      return res.status(400).json({success: false, message: "isActive must be true or false"});
    }
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({success: false, message: "Category not found"});
    }
    category.isActive = req.body.isActive;
    await category.save();
    await logAdminAction(req.user._id, category.isActive ? "activate category" : "deactivate category", "Category", category._id, category.name);
    res.status(200).json({
      success: true,
      message: category.isActive ? "Category activated" : "Category deactivated",
      data: { category },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createCategory, getCategories, updateCategory, updateCategoryStatus };
