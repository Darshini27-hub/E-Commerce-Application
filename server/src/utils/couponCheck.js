function getCouponError(coupon, itemsTotal, userId) {
  if (!coupon) 
    return 'Invalid coupon code';
  if (!coupon.isActive) 
    return 'This coupon is not active';
  if (new Date(coupon.expiryDate) < new Date()) 
    return 'This coupon has expired';
  if (coupon.usedBy.length >= coupon.usageLimit) 
    return 'This coupon usage limit is over';
  const alreadyUsed = coupon.usedBy.some((id) => id.toString() === userId.toString());
  if (alreadyUsed) 
    return 'You have already used this coupon';
  if (itemsTotal < coupon.minOrderValue) {
    return 'Minimum order value for this coupon is Rs. ' + coupon.minOrderValue;
  }
  return null;
}

module.exports = getCouponError;
