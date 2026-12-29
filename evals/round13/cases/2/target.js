function applyCoupon(subtotal, coupon) {
  const discount = coupon.percent
    ? Math.round((subtotal * coupon.percent) / 100)
    : coupon.amount;
  return { total: subtotal - discount, used: discount, left: 0 };
}

module.exports = { applyCoupon };
