const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {type: String, required: true, trim: true},
    slug: {type: String, default: ''},
    sku: {type: String, trim: true, default: ''},
    description: {type: String, required: true},
    price: {type: Number, required: true, min: 0},
    mrp: {type: Number, min: 0, default: 0 },
    category: {type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true},
    brand: {type: String, default: '', trim: true},
    images: {
      type: [String],
      validate: [(arr) => arr.length >= 1, 'At least one image URL is required'],
    },
    stock: {type: Number, required: true, min: 0, default: 0},
    ratingAvg: {type: Number, default: 0},
    ratingCount: {type: Number, default: 0},
    isActive: {type: Boolean, default: true},
    isFeatured: {type: Boolean, default: false},
  },
  { timestamps: true }
);

productSchema.index({name: 1});
productSchema.index({category: 1, isActive: 1});
productSchema.index({price: 1});
productSchema.index({createdAt: -1});
productSchema.index({ratingAvg: -1});

module.exports = mongoose.model('Product', productSchema);
