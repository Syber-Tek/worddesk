// Sections authored in the song editor become the tagged lyrics the hymn
// importer stores and the deck builder reads back. Repeated labels are
// numbered: Verse 1, Verse 2, Chorus 2, ...
export const buildSongLyrics = (
  sections,
  { title = "", author = "" } = {},
) => {
  const list = (Array.isArray(sections) ? sections : []).filter(
    (section) => section && String(section.text || "").trim(),
  );
  const counts = {};
  const blocks = list.map((section) => {
    const base = String(section.label || "Verse").trim() || "Verse";
    counts[base] = (counts[base] || 0) + 1;
    const label =
      counts[base] > 1 || /^verse$/i.test(base)
        ? `${base} ${counts[base]}`
        : base;
    return `[${label}]\n${String(section.text).trim()}`;
  });
  return `##Title=${title}\n##WordsBy=${author}\n\n${blocks.join("\n\n")}\n`;
};
