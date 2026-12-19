const Order = require("../models/Order");
const User = require("../models/User");
const Product = require("../models/Product");
const { LOW_STOCK } = require("../config/constants");

const getStats = async (req, res, next) => {
  try {
    if (req.user.role === "admin") {
      const revenueResult = await Order.aggregate([
        {$match: {status: "delivered"}},
        {$group: { _id: null, total: {$sum: "$grandTotal"}}},
      ]);
      const totalOrders = await Order.countDocuments();
      const totalCustomers = await User.countDocuments({ role: "customer" });
      const pendingOrders = await Order.countDocuments({ status: "pending" });
      const lowStockProducts = await Product.find({isActive: true, stock:{$lte: LOW_STOCK}})
        .select("name stock")
        .sort({ stock: 1 })
        .limit(10);
      const topProducts = await Order.aggregate([
        {$match: {status: {$ne: "cancelled"}}},
        {$unwind: "$items"},
        {$group: {_id: "$items.product", name: {$first: "$items.name"}, totalSold: {$sum: "$items.quantity"}}},
        {$sort: {totalSold: -1}},
        {$limit: 5 },
      ]);
      const ordersPerMonth = await Order.aggregate([
        {$group: {_id: { $dateToString: {format: "%Y-%m", date: "$createdAt", timezone: "Asia/Kolkata"}}, count: {$sum: 1}}},
        {$sort: {_id: 1}},
      ]);
      return res.status(200).json({
        success: true,
        message: "Dashboard fetched",
        data: {
          totalRevenue: revenueResult.length > 0 ? revenueResult[0].total : 0,
          totalOrders,
          totalCustomers,
          pendingOrders,
          lowStockProducts,
          topProducts,
          ordersPerMonth,
        },
      });
    }
    const recentOrders = await Order.find({user: req.user._id}).sort({createdAt: -1}).limit(5);
    const counts = await Order.aggregate([
      {$match: {user: req.user._id}},
      {$group: {_id: "$status", count:{$sum: 1}}},
    ]);
    const statusCounts = {pending: 0, confirmed: 0, shipped: 0, delivered: 0, cancelled: 0};
    counts.forEach((c) => {
      statusCounts[c._id] = c.count;
    });
    res.status(200).json({success: true, message: "Dashboard fetched", data: {recentOrders, statusCounts}});
  } catch (error) {
    next(error);
  }
};

module.exports = { getStats };
