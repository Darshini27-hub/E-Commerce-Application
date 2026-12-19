const mongoose = require('mongoose');

const stockLogSchema = new mongoose.Schema(
  {
    product: {type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true},
    admin: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true},
    oldStock: Number,
    newStock: Number,
    reason: {type: String, default: ''},
  },
  { timestamps: true }
);

module.exports = mongoose.model('StockLog', stockLogSchema);
