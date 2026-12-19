require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Review = require('../models/Review');
const Counter = require('../models/Counter');
const calculateOrderTotals = require('../utils/calculateOrderTotals');
const generateOrderNumber = require('../utils/generateOrderNumber');

if (process.env.NODE_ENV === 'production' && process.env.ALLOW_SEED !== 'true') {
  console.log('Seeding is disabled in production. Set ALLOW_SEED=true only if you really want it.');
  process.exit(1);
}

const img = (name) => '/images/' + name.toLowerCase().replace(/ /g, '-') + '.jpg';

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Removing old data...');
  await Promise.all([
    User.deleteMany(), Category.deleteMany(), Product.deleteMany(), Coupon.deleteMany(),
    Order.deleteMany(), Cart.deleteMany(), Review.deleteMany(), Counter.deleteMany(),
  ]);

  //users
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';
  await User.create({name: 'Admin User', email: 'admin@shop.com', password: adminPassword, role: 'admin'});
  const rahul = await User.create({name: 'Rahul', email: 'rahul@shop.com', password: 'Customer@123', phone: '9876543210'});
  const anitha = await User.create({name: 'Anitha', email: 'anitha@shop.com', password: 'Customer@123', phone: '9876501234'});

  //categories
  const names = ['Electronics', 'Fashion', 'Home and Kitchen', 'Books', 'Sports'];
  const cats = {};
  for (const name of names) {
    cats[name] = await Category.create({name: name, description: name + ' products'});
  }

  //products
  const list = [
    ['Wireless Mouse', 599, 799, 'Electronics', 'Logi', 40, true],
    ['Bluetooth Speaker', 1999, 2499, 'Electronics', 'Boomer', 25, true],
    ['USB-C Charger', 899, 999, 'Electronics', 'Logi', 60, false],
    ['Headphones', 1499, 1999, 'Electronics', 'Boomer', 3, false],       // low stock
    ['Cotton T-Shirt', 499, 699, 'Fashion', 'UrbanWear', 80, true],
    ['Denim Jeans', 1299, 1799, 'Fashion', 'UrbanWear', 35, false],
    ['Running Shoes', 2199, 2999, 'Fashion', 'Stride', 2, false],        // low stock
    ['Steel Water Bottle', 349, 449, 'Home and Kitchen', 'HomeMate', 100, true],
    ['Non-stick Pan', 799, 999, 'Home and Kitchen', 'HomeMate', 45, false],
    ['Table Lamp', 649, 899, 'Home and Kitchen', 'BrightLife', 0, false], // out of stock
    ['Novel', 299, 350, 'Books', 'PagePress', 120, true],
    ['Study Guide', 399, 450, 'Books', 'PagePress', 70, false],
    ['Cooking Recipes', 549, 650, 'Books', 'KitchenReads', 50, false],
    ['Yoga Mat', 799, 1099, 'Sports', 'FitLife', 55, true],
    ['Cricket Bat', 1899, 2299, 'Sports', 'Stride', 20, false],
    ['Football', 699, 899, 'Sports', 'Stride', 33, false],
  ];
  const products = [];
  for (const row of list) {
    const p = await Product.create({
      name: row[0], price: row[1], mrp: row[2], category: cats[row[3]]._id, brand: row[4],
      stock: row[5], isFeatured: row[6], sku: 'SKU-' + (products.length + 1001),
      description: row[0] + ' - good quality product for everyday use.',
      images: [img(row[0])],
    });
    products.push(p);
  }

  //coupons
  const nextYear = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
  await Coupon.create({code: 'WELCOME10', discountType: 'percentage', value: 10, minOrderValue: 500, maxDiscount: 200, expiryDate: nextYear, usageLimit: 100});
  await Coupon.create({code: 'FLAT100', discountType: 'flat', value: 100, minOrderValue: 999, expiryDate: nextYear, usageLimit: 100});
  await Coupon.create({code: 'OLD50', discountType: 'flat', value: 50, minOrderValue: 100, expiryDate: new Date('2024-01-01'), usageLimit: 10}); 

  //sample orders
  const makeOrder = async (user, status, picks, daysAgo) => {
    const items = picks.map(([index, quantity]) => ({
      product: products[index]._id, name: products[index].name, price: products[index].price,
      image: products[index].images[0], quantity: quantity,
    }));
    const totals = calculateOrderTotals(items, null);
    const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
    const history = [{ status: 'pending', changedAt: createdAt, note: 'Order placed' }];
    if (status !== 'pending') 
      history.push({ status: status, changedAt: new Date(), note: 'Sample data' });
    await Order.create({
      orderNumber: await generateOrderNumber(), user: user._id, items: items,
      shippingAddress: { fullName: user.name, phone: user.phone, line1: '12, Main Street', city: 'Chennai', state: 'Tamil Nadu', pincode: '600053' },
      paymentMethod: 'cod', paymentStatus: status === 'delivered' ? 'paid' : 'pending',
      paidAt: status === 'delivered' ? new Date() : undefined,
      deliveredAt: status === 'delivered' ? new Date() : undefined,
      itemsTotal: totals.itemsTotal, discount: totals.discount, tax: totals.tax, taxRate: totals.taxRate,
      shippingFee: totals.shippingFee, grandTotal: totals.grandTotal,
      status: status, statusHistory: history, createdAt: createdAt,
      cancelledAt: status === 'cancelled' ? new Date() : undefined,
      cancelReason: status === 'cancelled' ? 'Changed my mind' : undefined,
    });
  };

  await makeOrder(rahul, 'delivered', [[0, 1], [7, 2]], 40);
  await makeOrder(rahul, 'delivered', [[4, 2]], 12);
  await makeOrder(rahul, 'shipped', [[13, 1]], 3);
  await makeOrder(rahul, 'pending', [[10, 3]], 1);
  await makeOrder(anitha, 'confirmed', [[1, 1]], 2);
  await makeOrder(anitha, 'cancelled', [[5, 1]], 6);
  await makeOrder(anitha, 'delivered', [[11, 1], [12, 1]], 20);

  console.log('Seed finished!');
  console.log('Admin    : admin@shop.com  / ' + adminPassword);
  console.log('Customer : rahul@shop.com  / Customer@123');
  console.log('Customer : anitha@shop.com / Customer@123');
  process.exit(0);
};

seed().catch((error) => {
  console.log('Seed failed: ' + error.message);
  process.exit(1);
});
