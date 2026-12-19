const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {type: String, required: true, trim: true},
    email: {type: String, required: true, unique: true, lowercase: true, trim: true},
    password: {type: String, required: true, select: false},
    phone: {type: String, default: ''},
    role: {type: String, enum: ['customer', 'admin'], default: 'customer'},
    isBlocked: {type: Boolean, default: false},
    isEmailVerified: {type: Boolean, default: false},
    emailVerifyToken: {type: String, select: false},
    resetPasswordToken: {type: String, select: false},
    resetPasswordExpire: {type: Date, select: false},
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = function (plainPassword) {
  return bcrypt.compare(plainPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
