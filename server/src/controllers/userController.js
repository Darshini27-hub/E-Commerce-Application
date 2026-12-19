const User = require("../models/User");
const Order = require("../models/Order");
const escapeRegex = require("../utils/escapeRegex");
const getPagination = require("../utils/pagination");
const logAdminAction = require("../utils/auditLog");

const getUsers = async (req, res, next) => {
  try {
    const {page, limit, skip} = getPagination(req.query, 10);
    const filter = { role: "customer" };
    if (req.query.search) {
      const text = new RegExp(escapeRegex(req.query.search), "i");
      filter.$or = [{name: text}, {email: text}];
    }
    const total = await User.countDocuments(filter);
    const users = await User.find(filter).sort({createdAt: -1}).skip(skip).limit(limit);
    res.status(200).json({
      success: true,
      message: "Customers fetched",
      data: { users, total, page, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({success: false, message: "Customer not found"});
    }
    const orderCount = await Order.countDocuments({ user: user._id });
    res.status(200).json({success: true, message: "Customer fetched", data: {user, orderCount}});
  } catch (error) {
    next(error);
  }
};

const updateUserStatus = async (req, res, next) => {
  try {
    if (typeof req.body.isBlocked !== "boolean") {
      return res.status(400).json({success: false, message: "isBlocked must be true or false"});
    }
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({success: false, message: "Customer not found"});
    }
    if (user.role === "admin") {
      return res.status(400).json({success: false, message: "Admin cannot be blocked"});
    }
    user.isBlocked = req.body.isBlocked;
    await user.save();
    await logAdminAction(req.user._id, user.isBlocked ? "block user" : "unblock user", "User", user._id, user.email);
    res.status(200).json({
      success: true,
      message: user.isBlocked ? "User blocked" : "User unblocked",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUsers, getUser, updateUserStatus };
