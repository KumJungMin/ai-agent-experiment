const assert = require('node:assert/strict');
const { parseRange } = require('./lib.js');

assert.deepEqual(parseRange('bytes=0-99', 10000), { start: 0, end: 99 });
assert.deepEqual(parseRange('bytes=9900-', 10000), { start: 9900, end: 9999 });
assert.deepEqual(parseRange('bytes=-500', 10000), { start: 9500, end: 9999 });
assert.equal(parseRange('items=0-1', 10000), null);
