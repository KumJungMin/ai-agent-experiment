const assert = require('node:assert/strict');
const { mapLimit } = require('./lib.js');

(async () => {
  assert.deepEqual(await mapLimit([1, 2, 3], 2, async (n) => n * 2), [2, 4, 6]);
})();
