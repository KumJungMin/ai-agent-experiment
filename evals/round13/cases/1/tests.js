const assert = require('node:assert/strict');
const { formatBytes } = require('./lib.js');

assert.equal(formatBytes(10), '10 B');
assert.equal(formatBytes(1536), '2 KB');
assert.equal(formatBytes(-1), '-');
