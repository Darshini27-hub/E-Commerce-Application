const { TAX_RATE, SHIPPING_FEE, FREE_SHIPPING_ABOVE } = require('../config/constants');
const round2 = require('./round2');

function calculateOrderTotals(items, coupon) {
  let itemsTotal = 0;
  for (const item of items) {
    itemsTotal = itemsTotal + item.price * item.quantity;
  }
  itemsTotal = round2(itemsTotal);
  let discount = 0;
  if (coupon) {
    if (coupon.discountType === 'percentage') {
      discount = (itemsTotal * coupon.value) / 100;
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    } 
    else {
      discount = coupon.value;
    }
    if (discount > itemsTotal) {
      discount = itemsTotal;
    }
  }
  discount = round2(discount);
  const taxable = round2(itemsTotal - discount);
  const tax = round2(taxable * TAX_RATE);
  const shippingFee = taxable >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
  const grandTotal = round2(taxable + tax + shippingFee);

  return { itemsTotal, discount, taxable, tax, shippingFee, grandTotal, taxRate: TAX_RATE };
}

module.exports = calculateOrderTotals;
