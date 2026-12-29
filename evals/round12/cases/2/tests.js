const assert = require('node:assert/strict');
const { createSearch } = require('./lib.js');
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

(async () => {
  const search = createSearch(async (query) => [query], 5);
  search.input('a');
  await sleep(25);
  assert.deepEqual(search.state, { query: 'a', loading: false, results: ['a'], error: null });
})();
