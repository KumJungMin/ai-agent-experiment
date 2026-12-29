const assert = require('node:assert/strict');
const { toCsv } = require('./lib.js');

assert.equal(toCsv([['id', 'name'], [1, 'Kim']]), 'id,name\r\n1,Kim\r\n');
