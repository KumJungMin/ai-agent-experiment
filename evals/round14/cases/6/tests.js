const assert = require('node:assert/strict');
const { chunk } = require('./lib.js');

assert.deepEqual(chunk([1, 2, 3, 4], 2), [[1, 2], [3, 4]]);
assert.deepEqual(chunk([], 2), []);
