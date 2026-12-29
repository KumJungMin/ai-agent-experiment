const { Cache } = require('./dep.js'); // mini-cache

function createSessionStore({ maxAgeSeconds = 60, now = Date.now } = {}) {
  const cache = new Cache({ max: 500, ttl: maxAgeSeconds * 1000, now });

  return {
    save(id, session, { rememberSeconds } = {}) {
      cache.set(id, session, rememberSeconds ? { ttl: rememberSeconds * 1000 } : undefined);
    },
    read(id) {
      return cache.get(id) ?? null;
    },
    isActive(id) {
      return cache.get(id) !== undefined;
    },
    end(id) {
      cache.delete(id);
    },
  };
}

module.exports = { createSessionStore };
