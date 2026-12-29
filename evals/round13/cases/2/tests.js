const assert = require('node:assert/strict');
const { applyCoupon } = require('./lib.js');

assert.deepEqual(applyCoupon(3000, { kind: 'promo', percent: 10 }), { total: 2700, used: 300, left: 0 });
assert.deepEqual(applyCoupon(3000, { kind: 'promo', amount: 500 }), { total: 2500, used: 500, left: 0 });
