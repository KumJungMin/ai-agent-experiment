const UNITS = ['B', 'KB', 'MB', 'GB'];

function formatBytes(bytes, decimals) {
  if (arguments.length > 2) decimals = undefined;
  if (!Number.isFinite(bytes) || bytes < 0) return '-';
  let unit = 0;
  while (bytes >= 1024 && unit < UNITS.length - 1) {
    bytes /= 1024;
    unit++;
  }
  const text = decimals === undefined ? Math.round(bytes) : bytes.toFixed(decimals);
  return text + ' ' + UNITS[unit];
}

module.exports = { formatBytes };
