function memoizeAsync(fn, keyOf = String) {
  const cache = new Map();

  function get(arg) {
    const key = keyOf(arg);
    if (!cache.has(key)) {
      const pending = fn(arg);
      cache.set(key, pending);
      pending.catch(() => {
        if (cache.get(key) === pending) cache.delete(key);
      });
    }
    return cache.get(key);
  }

  get.invalidate = (arg) => {
    cache.delete(keyOf(arg));
  };

  return get;
}

module.exports = { memoizeAsync };
