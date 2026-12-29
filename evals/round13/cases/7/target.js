function createLock() {
  const tails = new Map();

  return async function withLock(key, task) {
    const previous = tails.get(key) ?? Promise.resolve();
    let release;
    tails.set(key, new Promise((resolve) => { release = resolve; }));
    await previous;
    const result = await task();
    release();
    return result;
  };
}

module.exports = { createLock };
