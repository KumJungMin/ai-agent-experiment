const assert = require('node:assert/strict');
const { roundCents } = require('./lib.js');

assert.equal(roundCents(1.2), 1);
assert.equal(roundCents(1.5), 2);
assert.equal(roundCents(1.7), 2);
