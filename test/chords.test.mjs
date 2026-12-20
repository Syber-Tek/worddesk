import assert from 'node:assert/strict';
import {
  isChordToken,
  stripChords,
  transposeChord,
  transposeLyrics,
  parseChordLine,
} from '../src/lib/chords.js';

// Chord vs annotation.
for (const token of ['C', 'Am', 'F#m7', 'Bb', 'G/B', 'Dsus4', 'Cmaj7', 'A7']) {
  assert.equal(isChordToken(token), true, `${token} should be a chord`);
}
for (const token of ['Verse 1', 'Chorus', 'John 3:16', 'Amazing', 'Bridge', 'God', 'note']) {
  assert.equal(isChordToken(token), false, `${token} should not be a chord`);
}

// Stripping leaves non-chord brackets alone.
assert.equal(stripChords('[C]Amazing [G]grace'), 'Amazing grace');
assert.equal(stripChords('[Verse 1] hello'), '[Verse 1] hello');

// Transpose up a whole tone, down a fourth, and keep slash basses.
assert.equal(transposeChord('C', 2), 'D');
assert.equal(transposeChord('Am', 2), 'Bm');
assert.equal(transposeChord('F#m7', 1), 'Gm7');
assert.equal(transposeChord('Bb', 2), 'C');
assert.equal(transposeChord('G/B', 2), 'A/C#');
assert.equal(transposeChord('C', 0), 'C');

assert.equal(transposeLyrics('[C]Amazing [G]grace', 2), '[D]Amazing [A]grace');
assert.equal(transposeLyrics('[Verse 1] x', 2), '[Verse 1] x');

// Rendering segments: chords sit above the text that follows them.
assert.deepEqual(parseChordLine('Amazing [C]grace [G]how'), [
  { chord: '', text: 'Amazing ' },
  { chord: 'C', text: 'grace ' },
  { chord: 'G', text: 'how' },
]);
assert.deepEqual(parseChordLine('no chords here'), [
  { chord: '', text: 'no chords here' },
]);

console.log('chords: all assertions passed');
