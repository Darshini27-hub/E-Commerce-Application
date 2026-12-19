const Cart = require('../models/Cart');
const round2 = require('./round2');
const calculateOrderTotals = require('./calculateOrderTotals');

const buildCart = async (userId) => {
  const cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    populate: {path: 'category', select: 'isActive'},
  });
  const items = [];
  let subtotal = 0;
  let itemCount = 0;
  let hasProblems = false;
  if (cart) {
    for (const item of cart.items) {
      const p = item.product;
      if (!p) 
        continue;
      let warning = '';
      if (!p.isActive || !p.category || !p.category.isActive) {
        warning = 'This product is no longer available';
      } 
      else if (p.stock === 0) {
        warning = 'Out of stock';
      } 
      else if (p.stock < item.quantity) {
        warning = 'Only ' + p.stock + ' left in stock';
      }
      if (warning) 
        hasProblems = true;
      const lineTotal = round2(p.price * item.quantity);
      subtotal = subtotal + lineTotal;
      itemCount = itemCount + item.quantity;
      items.push({
        product: { _id: p._id, name: p.name, image: p.images[0], price: p.price, stock: p.stock },
        quantity: item.quantity,
        lineTotal: lineTotal,
        warning: warning,
      });
    }
  }

  const totals = calculateOrderTotals(
    items.map((i) => ({ price: i.product.price, quantity: i.quantity })),
    null
  );

  return { items, subtotal: round2(subtotal), itemCount, hasProblems, totals };
};

module.exports = buildCart;
