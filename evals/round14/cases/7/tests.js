const assert = require('node:assert/strict');
const { createLock } = require('./lib.js');

(async () => {
  const withLock = createLock();
  assert.equal(await withLock('a', async () => 1), 1);
  assert.equal(await withLock('a', async () => 2), 2);
})();
