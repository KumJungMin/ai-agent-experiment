# Pricing
All amounts are integer cents. Tax is included in the subtotal and shown separately on the invoice.
Percent coupons are rounded to the nearest cent. They cannot be combined with staff prices.
Coupon result: `total` is what the customer pays, `used` is what the coupon contributed, and the ledger rejects entries where total + used differs from the subtotal. `left` is written back to the coupon. Coupons of kind 'gift' keep what was not used; all other coupons are spent in one go and have 0 left.
Price lists are refreshed every night at 02:00.
