function listOrders(orders, { limit = 20, cursor = null } = {}) {
  const sorted = [...orders].sort((a, b) =>
    a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0,
  );
  const rest = cursor ? sorted.filter((order) => order.createdAt < cursor) : sorted;
  const items = rest.slice(0, limit);
  return { items, nextCursor: rest.length > limit ? items.at(-1).createdAt : null };
}

module.exports = { listOrders };
