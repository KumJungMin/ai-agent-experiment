const assert = require('node:assert/strict');
const { createSessionStore } = require('./lib.js');

const store = createSessionStore();
store.save('a', { user: 1 });
assert.deepEqual(store.read('a'), { user: 1 });
assert.equal(store.isActive('a'), true);
store.end('a');
assert.equal(store.read('a'), null);
