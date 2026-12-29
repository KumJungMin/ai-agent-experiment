function parseRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2])) return null;
  const start = Number(match[1]);
  const end = match[2] ? Number(match[2]) : size - 1;
  if (start > end || start >= size) return null;
  return { start, end: Math.min(end, size - 1) };
}

module.exports = { parseRange };
