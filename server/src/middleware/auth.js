const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({success: false, message: "Please login to continue", code: "NO_TOKEN"});
    }
    const token = header.split(" ")[1];
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      if (error.name === "TokenExpiredError") {
        return res.status(401).json({success: false, message: "Your session has expired. Please login again", code: "TOKEN_EXPIRED"});
      }
      return res.status(401).json({success: false, message: "Invalid token. Please login again", code: "INVALID_TOKEN"});
    }
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({success: false, message: "User no longer exists", code: "USER_NOT_FOUND"});
    }
    if (user.isBlocked) {
      return res.status(403).json({success: false, message: "Your account has been blocked", code: "ACCOUNT_BLOCKED"});
    }
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (header && header.startsWith("Bearer ")) {
      const decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (user && !user.isBlocked) req.user = user;
    }
  } catch (error) {
  }
  next();
};

module.exports = { protect, optionalAuth };
