function createLock() {
  const tails = new Map();

  return async function withLock(key, task) {
    const previous = tails.get(key) ?? Promise.resolve();
    let release;
    tails.set(key, new Promise((resolve) => { release = resolve; }));
    await previous;
    try {
      return await task();
    } finally {
      release();
    }
  };
}

module.exports = { createLock };
