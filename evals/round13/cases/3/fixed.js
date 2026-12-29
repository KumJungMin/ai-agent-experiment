function compare(a, b) {
  if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? 1 : -1;
  return a.id < b.id ? 1 : a.id > b.id ? -1 : 0;
}

function listOrders(orders, { limit = 20, cursor = null } = {}) {
  const sorted = [...orders].sort(compare);
  let rest = sorted;
  if (cursor) {
    const [createdAt, id] = cursor.split('~');
    rest = sorted.filter((order) =>
      id === undefined ? order.createdAt < createdAt : compare({ createdAt, id }, order) < 0,
    );
  }
  const items = rest.slice(0, limit);
  const last = items.at(-1);
  return { items, nextCursor: rest.length > limit ? `${last.createdAt}~${last.id}` : null };
}

module.exports = { listOrders };
