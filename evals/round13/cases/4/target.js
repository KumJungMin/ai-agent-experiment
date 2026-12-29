const { Cache } = require('./dep.js'); // mini-cache

function createSessionStore({ maxAgeSeconds = 60, now = Date.now } = {}) {
  const cache = new Cache({ max: 500, maxAge: maxAgeSeconds * 1000, now });

  return {
    save(id, session, { rememberSeconds } = {}) {
      cache.set(id, session, rememberSeconds ? rememberSeconds * 1000 : undefined);
    },
    read(id) {
      return cache.get(id) ?? null;
    },
    isActive(id) {
      return cache.has(id);
    },
    end(id) {
      cache.delete(id);
    },
  };
}

module.exports = { createSessionStore };
