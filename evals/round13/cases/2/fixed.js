function applyCoupon(subtotal, coupon) {
  if (coupon.percent) {
    const discount = Math.round((subtotal * coupon.percent) / 100);
    return { total: subtotal - discount, used: discount, left: 0 };
  }
  const used = Math.min(coupon.amount, subtotal);
  return { total: subtotal - used, used, left: coupon.kind === 'gift' ? coupon.amount - used : 0 };
}

module.exports = { applyCoupon };
