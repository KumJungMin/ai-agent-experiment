const assert = require('node:assert/strict');
const { countNights } = require('./lib.js');

assert.equal(countNights(new Date(2025, 0, 1, 15), new Date(2025, 0, 3, 11)), 2);
assert.equal(countNights(new Date(2025, 0, 1, 9), new Date(2025, 0, 1, 23)), 0);
