const assert = require('node:assert/strict');
const { slugify } = require('./lib.js');

assert.equal(slugify('Hello, World!'), 'hello-world');
assert.equal(slugify('  Top 10 '), 'top-10');
