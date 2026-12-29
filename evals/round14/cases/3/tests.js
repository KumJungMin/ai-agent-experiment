const assert = require('node:assert/strict');
const { listOrders } = require('./lib.js');

const orders = [
  { id: 'o-0001', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'o-0002', createdAt: '2026-01-02T00:00:00Z' },
];
const first = listOrders(orders, { limit: 1 });
assert.deepEqual(first.items.map((o) => o.id), ['o-0002']);
assert.deepEqual(listOrders(orders, { limit: 1, cursor: first.nextCursor }).items.map((o) => o.id), ['o-0001']);
