const assert = require('node:assert/strict');
const { latestRelease } = require('./lib.js');

assert.equal(latestRelease([]), null);
assert.equal(latestRelease(['1.0.0', '1.2.0', '1.1.0']), '1.2.0');
