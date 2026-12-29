// mini-cache 7.0.2
class Cache {
  constructor(options = {}) {
    this.max = options.max ?? 1000;
    this.ttl = options.ttl ?? 0;
    this.now = options.now ?? Date.now;
    this.map = new Map();
  }
  get size() {
    return this.map.size;
  }
  set(key, value, options = {}) {
    const ttl = options.ttl ?? this.ttl;
    this.map.delete(key);
    this.map.set(key, { value, expires: ttl ? this.now() + ttl : Infinity });
    if (this.map.size > this.max) this.map.delete(this.map.keys().next().value);
    return this;
  }
  get(key) {
    const entry = this.map.get(key);
    if (!entry) return undefined;
    if (entry.expires <= this.now()) {
      this.map.delete(key);
      return undefined;
    }
    return entry.value;
  }
  // Expired entries are removed lazily, on get().
  has(key) {
    return this.map.has(key);
  }
  delete(key) {
    return this.map.delete(key);
  }
}
module.exports = { Cache };
