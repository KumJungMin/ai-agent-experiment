# Exports
Exports are read by the partner's importer and by spreadsheets. Files are UTF-8 without a byte order mark; lines end with CRLF, including the last one.
Quoting: double quotes, with quotes inside a value doubled. A value is quoted when it contains a comma, a quote or a line break, or when it starts or ends with white space, which the importer would otherwise trim. Other values are written bare; the importer rejects quoted numbers.
A missing value (null or undefined) is an empty field. An empty string is written as "" because the importer treats the two differently: an empty field leaves the stored value alone, "" clears it.
Files above 50 MB are split. Exports are deleted after 14 days.
