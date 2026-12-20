// ChordPro (.cho / .chordpro / .crd / .pro) is a plain-text song format:
// metadata and section markers live in {directives}, chords are inline in
// [square brackets]. WordDesk presents lyrics, so chords are stripped.

const META_DIRECTIVE =
  /^\{\s*(title|t|subtitle|st|artist|author|composer|lyricist|key|capo|tempo|time|album|year|copyright|cc|meta|define|chord|diagrams?|transpose|columns|col)\s*:([^}]*)\}$/i

const SECTION_DIRECTIVE =
  /^\{\s*(soc|eoc|sov|eov|sob|eob|start_of_chorus|end_of_chorus|start_of_verse|end_of_verse|start_of_bridge|end_of_bridge|comment|c|comment_italic|ci|comment_box|cb|new_page|np|column_break|colb)\s*:?[^}]*\}$/i

export const CHORDPRO_EXTENSIONS = ['.cho', '.chordpro', '.crd', '.pro', '.pros']

export const isChordProFile = (filePath) =>
  CHORDPRO_EXTENSIONS.includes(String(filePath || '').toLowerCase().slice(String(filePath || '').lastIndexOf('.')))

export function parseChordPro(text) {
  const meta = {}
  const body = []

  for (const raw of String(text || '').replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const line = raw.trimEnd()
    const metaMatch = line.trim().match(META_DIRECTIVE)
    if (metaMatch) {
      const key = metaMatch[1].toLowerCase()
      const value = metaMatch[2].trim()
      if (!meta[key]) meta[key] = value
      continue
    }
    if (SECTION_DIRECTIVE.test(line.trim())) {
      // A section marker is a slide break, like a blank line between stanzas.
      body.push('')
      continue
    }
    // Drop any remaining directive but keep inline chords: the deck builder
    // splits them into a chord layer plus plain text, so a hymn can show chords
    // and still read cleanly.
    body.push(line.replace(/\{[^}]*\}/g, ''))
  }

  const lyrics = body
    .join('\n')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  return {
    title: (meta.title || meta.t || '').trim(),
    author: (meta.author || meta.artist || meta.composer || meta.lyricist || '').trim(),
    lyrics,
  }
}
