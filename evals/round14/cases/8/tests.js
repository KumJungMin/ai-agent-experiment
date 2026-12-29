const assert = require('node:assert/strict');
const { resolveSettings } = require('./lib.js');

const defaults = { retries: 3, timeoutMs: 5000, verbose: false, region: 'eu', label: 'Shop' };
assert.deepEqual(resolveSettings({}, defaults), defaults);
assert.equal(resolveSettings({ retries: 5 }, defaults).retries, 5);
