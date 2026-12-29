function cell(value) {
  if (value === null || value === undefined) return '';
  const text = String(value);
  return text === '' || /[",\r\n]|^\s|\s$/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text;
}

function toCsv(rows) {
  return rows.map((row) => row.map(cell).join(',') + '\r\n').join('');
}

module.exports = { toCsv };
