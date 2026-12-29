function memoizeAsync(fn, keyOf = String) {
  const cache = new Map();

  function get(arg) {
    const key = keyOf(arg);
    if (!cache.has(key)) cache.set(key, fn(arg));
    return cache.get(key);
  }

  get.invalidate = (arg) => {
    cache.delete(keyOf(arg));
  };

  return get;
}

module.exports = { memoizeAsync };
