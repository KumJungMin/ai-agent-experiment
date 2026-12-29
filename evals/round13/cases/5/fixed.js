const { compare } = require('./dep.js'); // ver-order

function latestRelease(versions) {
  if (versions.length === 0) return null;
  return [...versions].sort(compare).at(-1);
}

module.exports = { latestRelease };
