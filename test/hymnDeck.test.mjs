import assert from 'node:assert/strict';
import { splitHymnStanzas, splitHymnSlides, buildHymnDeck } from '../src/lib/hymnDeck.js';

const lyrics = 'Amazing grace\nhow sweet the sound\n\nTwas grace that taught\nmy heart to fear\nand grace my fears relieved';

// Default: one slide per stanza, text untouched.
assert.deepEqual(splitHymnStanzas(lyrics), [
  'Amazing grace\nhow sweet the sound',
  'Twas grace that taught\nmy heart to fear\nand grace my fears relieved',
]);

// N lines per slide, never crossing a stanza boundary.
assert.deepEqual(splitHymnStanzas(lyrics, '2'), [
  'Amazing grace\nhow sweet the sound',
  'Twas grace that taught\nmy heart to fear',
  'and grace my fears relieved',
]);
assert.deepEqual(splitHymnStanzas(lyrics, '1').length, 5);
assert.deepEqual(splitHymnStanzas(lyrics, '4'), [
  'Amazing grace\nhow sweet the sound',
  'Twas grace that taught\nmy heart to fear\nand grace my fears relieved',
]);

// Single-line stanzas and blank input do not break it.
assert.deepEqual(splitHymnStanzas('one line only', '2'), ['one line only']);
assert.deepEqual(splitHymnStanzas('', '2'), ['']);

// A blank line is a stanza break, so it never produces an empty slide.
assert.deepEqual(splitHymnStanzas('a\n\nb\n\nc', '1'), ['a', 'b', 'c']);

// The deck keeps the hymn identity on every slide.
const deck = buildHymnDeck(
  { title: 'Amazing Grace', hymn_number: 1, category: 'Methodist Hymnal', lyrics },
  '1',
);
assert.equal(deck.length, 5);
assert.ok(deck.every((slide) => slide.type === 'Hymn' && slide.hymnLabel === 'MH 1'));

// Section tags name the slides, are stripped from the text, and lines-per-slide
// applies inside a section rather than across its boundary.
const plain = (slides) => slides.map(({ label, text }) => ({ label, text }));
const tagged = '[Verse 1]\nAmazing grace\nhow sweet\n\n[Chorus]\nPraise him';
assert.deepEqual(plain(splitHymnSlides(tagged)), [
  { label: 'Verse 1', text: 'Amazing grace\nhow sweet' },
  { label: 'Chorus', text: 'Praise him' },
]);
assert.deepEqual(plain(splitHymnSlides(tagged, '1')), [
  { label: 'Verse 1', text: 'Amazing grace' },
  { label: 'Verse 1', text: 'how sweet' },
  { label: 'Chorus', text: 'Praise him' },
]);
assert.deepEqual(
  buildHymnDeck({ title: 'Tagged', lyrics: tagged }).map((s) => s.section),
  ['Verse 1', 'Chorus'],
);
// Curly-brace tags work too (ChordPro-style comments).
assert.deepEqual(plain(splitHymnSlides('{Bridge}\nline')), [{ label: 'Bridge', text: 'line' }]);

// Inline chords go to a parallel field and never leak into the displayed text.
assert.deepEqual(splitHymnSlides('[C]Amazing [G]grace'), [
  { label: '', text: 'Amazing grace', chords: '[C]Amazing [G]grace' },
]);
assert.equal(splitHymnSlides('no chords')[0].chords, null);

console.log('hymnDeck: all assertions passed');
