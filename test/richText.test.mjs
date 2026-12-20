import assert from 'node:assert/strict';
import { parseRichText, stripRichText } from '../src/lib/richText.js';

assert.deepEqual(parseRichText('plain text'), [
  { text: 'plain text', style: {} },
]);

assert.deepEqual(parseRichText('a <b>bold</b> c'), [
  { text: 'a ', style: {} },
  { text: 'bold', style: { bold: true } },
  { text: ' c', style: {} },
]);

// Nested tags combine.
assert.deepEqual(parseRichText('<b><i>x</i></b>'), [
  { text: 'x', style: { bold: true, italic: true } },
]);

assert.deepEqual(parseRichText('<color value="#ff0000">red</color>'), [
  { text: 'red', style: { color: '#ff0000' } },
]);
assert.deepEqual(parseRichText('<size value="1.4">big</size>'), [
  { text: 'big', style: { size: 1.4 } },
]);

// An unclosed tag still styles the rest; a stray closing tag is ignored.
assert.deepEqual(parseRichText('<u>under'), [
  { text: 'under', style: { underline: true } },
]);
assert.deepEqual(parseRichText('x</b>y'), [
  { text: 'x', style: {} },
  { text: 'y', style: {} },
]);

// Foreign HTML is not a tag we understand, so it stays literal text.
assert.deepEqual(parseRichText('<script>alert(1)</script>'), [
  { text: '<script>alert(1)</script>', style: {} },
]);

assert.equal(stripRichText('<b>Hello</b> <color value="#f00">world</color>'), 'Hello world');
assert.equal(stripRichText(''), '');

console.log('richText: all assertions passed');
