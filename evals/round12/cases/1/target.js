const UNITS = ['B', 'KB', 'MB', 'GB'];

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '-';
  let unit = 0;
  while (bytes >= 1024 && unit < UNITS.length - 1) {
    bytes /= 1024;
    unit++;
  }
  return Math.round(bytes) + ' ' + UNITS[unit];
}

module.exports = { formatBytes };
