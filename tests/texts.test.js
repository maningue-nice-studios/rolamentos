const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { TEXT, SHOUTS } = require('../js/texts.js');
test('Portuguese and English have the same words, none empty', () => {
  assert.deepEqual(Object.keys(TEXT.pt).sort(), Object.keys(TEXT.en).sort());
  for (const l of ['pt', 'en']) for (const [k, v] of Object.entries(TEXT[l])) for (const s of [].concat(v)) assert.ok(s.trim(), l + ' ' + k);
  for (const k in TEXT.pt) { assert.equal([].concat(TEXT.pt[k]).length, [].concat(TEXT.en[k]).length, k); [].concat(TEXT.pt[k]).forEach((s, i) => assert.equal(s.includes('{n}'), [].concat(TEXT.en[k])[i].includes('{n}'), k)); }
});
test('every word the page asks for exists', () => { const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8'); for (const [, k] of html.matchAll(/data-t="(\w+)"/g)) assert.ok(TEXT.pt[k], k); });
test('every shout has its meaning in English', () => { for (const l of Object.values(SHOUTS)) for (const s of l) assert.ok(s[0] && s[1]); });
