import assert from 'node:assert/strict';
import { buildSongLyrics } from '../src/lib/songSections.js';
import { splitHymnSlides } from '../src/lib/hymnDeck.js';

const lyrics = buildSongLyrics(
  [
    { label: 'Verse', text: 'first verse' },
    { label: 'Chorus', text: 'the chorus' },
    { label: 'Verse', text: 'second verse' },
    { label: 'Chorus', text: 'the chorus again' },
    { label: 'Bridge', text: '   ' }, // empty sections are dropped
  ],
  { title: 'Test Song', author: 'Someone' },
);

assert.match(lyrics, /^##Title=Test Song\n##WordsBy=Someone\n/);
assert.match(lyrics, /\[Verse 1\]\nfirst verse/);
assert.match(lyrics, /\[Verse 2\]\nsecond verse/);
assert.match(lyrics, /\[Chorus\]\nthe chorus/);
assert.match(lyrics, /\[Chorus 2\]\nthe chorus again/);
assert.ok(!lyrics.includes('[Bridge]'), 'empty sections must not be written');

// Round trip: what the editor writes is what the quick-jump pills read. The
// importer strips the ##Key=Value metadata lines before storing lyrics.
const body = lyrics
  .split(/\r?\n/)
  .filter((line) => !/^#+\s*[A-Za-z0-9_]+\s*=/.test(line))
  .join('\n');
assert.deepEqual(
  splitHymnSlides(body).map((slide) => slide.label),
  ['Verse 1', 'Chorus', 'Verse 2', 'Chorus 2'],
);

console.log('songSections: all assertions passed');
