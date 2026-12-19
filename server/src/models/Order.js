const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {type: String, unique: true},
    user: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true},
    items: [
      {
        product: {type: mongoose.Schema.Types.ObjectId, ref: 'Product'},
        name: String,
        price: Number,
        image: String,
        quantity: Number,
      },
    ],
    shippingAddress: {
      fullName: String,
      phone: String,
      line1: String,
      city: String,
      state: String,
      pincode: String,
    },
    paymentMethod: {type: String, enum: ['cod', 'mock_online'], required: true},
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    itemsTotal: Number,
    discount: Number,
    tax: Number,
    taxRate: Number, 
    shippingFee: Number,
    grandTotal: Number,
    coupon: {type: mongoose.Schema.Types.ObjectId, ref: 'Coupon'},
    couponCode: String,
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    statusHistory: [
      {
        status: String,
        changedAt: {type: Date, default: Date.now},
        changedBy: {type: mongoose.Schema.Types.ObjectId, ref: 'User'},
        note: String,
      },
    ],
    trackingNumber: String,
    cancelReason: String,
    cancelledAt: Date,
    deliveredAt: Date,
    paidAt: Date,
  },
  { timestamps: true }
);

orderSchema.index({user: 1, createdAt: -1});
orderSchema.index({status: 1, createdAt: -1});
orderSchema.index({'items.product': 1});

module.exports = mongoose.model('Order', orderSchema);
