// Hymn lyrics become a deck of slides: one per stanza by default, or one per
// N lines so a choir reading ahead can choose 1 (teleprompter), 2, 4 or a whole
// stanza. Splitting never crosses a stanza boundary.
//
// Lyrics may also carry section tags on their own line: [Verse 1], {Chorus},
// [Bridge], ... Those name each slide for the quick-jump pills and are stripped
// from the text that goes on air.

const SECTION_TAG = /^\s*[\[{]\s*(.+?)\s*[\]}]\s*$/;

import { stripChords } from './chords.js';

const chunk = (lines, perSlide) => {
  if (!Number.isFinite(perSlide) || perSlide < 1) return [lines];
  const out = [];
  for (let i = 0; i < lines.length; i += perSlide) {
    out.push(lines.slice(i, i + perSlide));
  }
  return out;
};

// [{ label, text }] in deck order.
export const splitHymnSlides = (lyrics, linesPerSlide = "all") => {
  if (!lyrics) return [{ label: "", text: "" }];

  const raw = String(lyrics).split(/\r?\n/);
  const hasTags = raw.some((line) => SECTION_TAG.test(line) && line.trim());

  let sections;
  if (hasTags) {
    sections = [];
    let current = { label: "", lines: [] };
    for (const line of raw) {
      const tag = line.match(SECTION_TAG);
      if (tag) {
        if (current.lines.some((l) => l.trim())) sections.push(current);
        current = { label: tag[1].trim(), lines: [] };
      } else {
        current.lines.push(line);
      }
    }
    if (current.lines.some((l) => l.trim())) sections.push(current);
  } else {
    // Untagged lyrics keep the old behaviour: a blank line is a stanza break.
    sections = String(lyrics)
      .split(/\n\s*\n/)
      .map((stanza) => stanza.trim())
      .filter(Boolean)
      .map((stanza) => ({ label: "", lines: stanza.split(/\r?\n/) }));
  }

  const perSlide = Number(linesPerSlide);
  const slides = [];
  for (const section of sections) {
    const lines = section.lines.filter((line) => line.trim());
    for (const group of chunk(lines, perSlide)) {
      const chords = group.some((line) => stripChords(line) !== line)
        ? group.join("\n")
        : null;
      slides.push({
        label: section.label,
        text: group.map(stripChords).join("\n"),
        chords,
      });
    }
  }
  return slides.length > 0 ? slides : [{ label: "", text: "", chords: null }];
};

// Text-only helper kept for callers that do not care about section labels.
export const splitHymnStanzas = (lyrics, linesPerSlide = "all") =>
  splitHymnSlides(lyrics, linesPerSlide).map((slide) => slide.text);

export const buildHymnDeck = (item, linesPerSlide = "all") => {
  const slides = splitHymnSlides(item.content || item.lyrics, linesPerSlide);
  const hymnLabel = item.hymn_number
    ? `${String(item.category || "").includes("Methodist") ? "MH" : "PH"} ${item.hymn_number}`
    : "";
  return slides.map((slide) => ({
    id: `hymn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: item.title || "Untitled",
    content: slide.text,
    chords: slide.chords,
    section: slide.label,
    type: "Hymn",
    hymnLabel,
  }));
};
