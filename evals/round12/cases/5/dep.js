// ver-order 2.3.0
function parse(version) {
  const [core, pre] = String(version).replace(/^v/, '').split('+')[0].split(/-(.*)/s);
  return { core: core.split('.').map(Number), pre: pre ? pre.split('.') : [] };
}
function compareId(a, b) {
  const na = /^\d+$/.test(a), nb = /^\d+$/.test(b);
  if (na && nb) return Math.sign(a - b);
  if (na !== nb) return na ? -1 : 1;
  return a < b ? -1 : a > b ? 1 : 0;
}
function compare(x, y) {
  const a = parse(x), b = parse(y);
  for (let i = 0; i < 3; i++) {
    const d = Math.sign((a.core[i] || 0) - (b.core[i] || 0));
    if (d) return d;
  }
  if (!a.pre.length || !b.pre.length) return Math.sign(b.pre.length - a.pre.length);
  for (let i = 0; i < Math.max(a.pre.length, b.pre.length); i++) {
    if (a.pre[i] === undefined) return -1;
    if (b.pre[i] === undefined) return 1;
    const d = compareId(a.pre[i], b.pre[i]);
    if (d) return d;
  }
  return 0;
}
module.exports = { compare };
