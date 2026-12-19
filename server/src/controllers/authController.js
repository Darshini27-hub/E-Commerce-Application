const crypto = require("crypto");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const { isText, isValidEmail, isValidPhone, getPasswordError } = require("../utils/validators");

const userData = (user) => {
  return { _id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role };
};

const register = async (req, res, next) => {
  try {
    const {name, email, password} = req.body;
    const errors = [];
    if (!isText(name)) 
      errors.push({field: "name", message: "Name is required"});
    if (!isValidEmail(email)) 
      errors.push({field: "email", message: "Enter a valid email"});
    const passwordError = getPasswordError(password);
    if (passwordError) 
      errors.push({field: "password", message: passwordError});
    if (errors.length > 0) {
      return res.status(400).json({success: false, message: errors[0].message, errors});
    }
    const exists = await User.findOne({email: email.toLowerCase()});
    if (exists) {
      return res.status(409).json({success: false, message: "Email already registered"});
    }
    const user = await User.create({ name: name.trim(), email, password, role: "customer" });
    res.status(201).json({
      success: true,
      message: "Registered successfully",
      data: { token: generateToken(user._id), user: userData(user) },
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const {email, password} = req.body;
    if (!isValidEmail(email) || typeof password !== "string" || password === "") {
      return res.status(400).json({success: false, message: "Email and password are required"});
    }
    const user = await User.findOne({email: email.toLowerCase()}).select("+password");
    if (!user) {
      return res.status(401).json({success: false, message: "Invalid email or password"});
    }
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({success: false, message: "Invalid email or password"});
    }
    if (user.isBlocked) {
      return res.status(403).json({success: false, message: "Your account has been blocked", code: "ACCOUNT_BLOCKED"});
    }
    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {token: generateToken(user._id), user: userData(user)},
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    res.status(200).json({success: true, message: "Profile fetched", data: { user: userData(req.user)}});
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const {name, phone} = req.body;

    const errors = [];
    if (name !== undefined && !isText(name)) 
      errors.push({field: "name", message: "Name cannot be empty"});
    if (phone && !isValidPhone(phone)) 
      errors.push({field: "phone", message: "Enter a valid 10 digit mobile number"});
    if (errors.length > 0) {
      return res.status(400).json({success: false, message: errors[0].message, errors});
    }
    const user = await User.findById(req.user._id);
    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = phone;
    await user.save();
    res.status(200).json({success: true, message: "Profile updated", data: { user: userData(user)}});
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (typeof oldPassword !== "string" || oldPassword === "") {
      return res.status(400).json({success: false, message: "Old password is required", errors: [{ field: "oldPassword", message: "Old password is required"}]});
    }
    const passwordError = getPasswordError(newPassword);
    if (passwordError) {
      return res.status(400).json({success: false, message: passwordError, errors: [{ field: "newPassword", message: passwordError}]});
    }
    const user = await User.findById(req.user._id).select("+password");
    const isMatch = await user.matchPassword(oldPassword);
    if (!isMatch) {
      return res.status(400).json({success: false, message: "Old password is wrong", errors: [{ field: "oldPassword", message: "Old password is wrong"}]});
    }
    user.password = newPassword;
    await user.save();
    res.status(200).json({success: true, message: "Password changed successfully", data:{}});
  } catch (error) {
    next(error);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!isValidEmail(email)) {
      return res.status(400).json({success: false, message: "Enter a valid email", errors: [{ field: "email", message: "Enter a valid email"}]});
    }

    const message = "If this email is registered, a reset link has been created";
    const user = await User.findOne({email: email.toLowerCase()});
    if (!user) {
      return res.status(200).json({success: true, message, data:{}});
    }

    const token = crypto.randomBytes(20).toString("hex");
    user.resetPasswordToken = crypto.createHash("sha256").update(token).digest("hex");
    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000; // 15 minutes
    await user.save();

    const link = process.env.CLIENT_URL.split(",")[0].trim() + "/reset-password/" + token;
    console.log("Password reset link for " + user.email + ": " + link);

    const data = process.env.NODE_ENV === "production" ? {} : {resetLink: link};
    res.status(200).json({success: true, message, data});
  } catch (error) {
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const passwordError = getPasswordError(req.body.password);
    if (passwordError) {
      return res.status(400).json({success: false, message: passwordError, errors: [{ field: "password", message: passwordError}]});
    }
    const hashed = crypto.createHash("sha256").update(req.params.token).digest("hex");
    const user = await User.findOne({
      resetPasswordToken: hashed,
      resetPasswordExpire: { $gt: Date.now() },
    });
    if (!user) {
      return res.status(400).json({success: false, message: "Reset link is invalid or expired"});
    }
    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();
    res.status(200).json({success: true, message: "Password reset successful. Please login", data:{}});
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, updateProfile, changePassword, forgotPassword, resetPassword };
