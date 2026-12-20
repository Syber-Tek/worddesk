// ChordPro stores chords inline: "[C]Amazing [G]grace". These helpers decide
// what is really a chord (so "[John 3:16]" or a section tag is left alone),
// strip or transpose the chord tokens, and split a line for rendering the
// chords above the words.

const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const SEMITONE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const TOKEN = /\[([^\]]+)\]/g;

// Root, an optional quality/number suffix and an optional slash bass. Keeping
// this strict is what stops "[God]" or "[Bridge]" from being treated as chords.
const CHORD_SUFFIX =
  /^(?:(?:maj|min|m|M|dim|aug|sus|add|no|\u00b0|\u00f8|\+|-)?\d*(?:(?:sus|add|maj|min|no|b|#)\d*)*(?:\/[A-G][#b]?)?)?$/;

export const isChordToken = (token) => {
  const match = String(token || '').trim().match(/^([A-G][#b]?)(.*)$/);
  return Boolean(match) && CHORD_SUFFIX.test(match[2]);
};

export const stripChords = (line) =>
  String(line || '').replace(TOKEN, (all, token) =>
    isChordToken(token) ? '' : all,
  );

export const transposeChord = (chord, semitones) => {
  const steps = Number(semitones) || 0;
  if (!steps) return chord;
  const preferFlat = String(chord).includes('b');
  return String(chord).replace(
    /^([A-G][#b]?)|(?<=\/)([A-G][#b]?)/g,
    (note) => {
      const match = note.match(/^([A-G])([#b]?)$/);
      if (!match) return note;
      let index =
        SEMITONE[match[1]] + (match[2] === '#' ? 1 : match[2] === 'b' ? -1 : 0);
      index = (((index + steps) % 12) + 12) % 12;
      return (preferFlat ? FLAT : SHARP)[index];
    },
  );
};

export const transposeLyrics = (lyrics, semitones) =>
  String(lyrics || '').replace(TOKEN, (all, token) =>
    isChordToken(token) ? `[${transposeChord(token, semitones)}]` : all,
  );

// [{ chord, text }] in reading order. The chord sits above the text that
// follows it, so "Amazing [C]grace" gives [{ chord: '', text: 'Amazing ' },
// { chord: 'C', text: 'grace' }].
export const parseChordLine = (line) => {
  const source = String(line || '');
  const segments = [];
  let last = 0;
  let pending = '';
  TOKEN.lastIndex = 0;
  let match;
  while ((match = TOKEN.exec(source))) {
    if (!isChordToken(match[1])) continue;
    segments.push({ chord: pending, text: source.slice(last, match.index) });
    pending = match[1];
    last = match.index + match[0].length;
  }
  segments.push({ chord: pending, text: source.slice(last) });
  return segments;
};
