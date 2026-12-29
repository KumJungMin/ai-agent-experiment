const assert = require('node:assert/strict');
const { memoizeAsync } = require('./lib.js');

(async () => {
  let calls = 0;
  const load = memoizeAsync(async (id) => { calls++; return id; });
  assert.equal(await load('a'), 'a');
  assert.equal(await load('a'), 'a');
  assert.equal(calls, 1);
})();
