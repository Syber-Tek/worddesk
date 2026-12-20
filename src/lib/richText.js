// Minimal rich text for custom slides: <b>, <i>, <u>, <color value="#hex"> and
// <size value="1.4">. Anything else stays literal text, and the output renders
// React spans (never innerHTML), so pasted HTML cannot become executable markup.

const TAG = /<(\/?)(b|i|u|color|size)((?:\s+\w+="[^"]*")*)\s*>/gi;

const readAttrs = (raw) => {
  const attrs = {};
  for (const match of String(raw || '').matchAll(/(\w+)="([^"]*)"/g)) {
    attrs[match[1].toLowerCase()] = match[2];
  }
  return attrs;
};

const styleOf = (stack) => {
  const style = {};
  for (const token of stack) Object.assign(style, token.style);
  return style;
};

// Flat runs of text with the styles that applied at that point:
// [{ text, style: { bold, italic, underline, color, size } }]
export function parseRichText(input) {
  const text = String(input ?? '');
  const runs = [];
  const stack = [];
  let last = 0;

  for (const match of text.matchAll(TAG)) {
    if (match.index > last) {
      runs.push({ text: text.slice(last, match.index), style: styleOf(stack) });
    }
    last = match.index + match[0].length;
    const closing = match[1] === '/';
    const tag = match[2].toLowerCase();

    if (closing) {
      // Close the nearest matching tag; a stray close is ignored.
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].tag === tag) {
          stack.splice(i, 1);
          break;
        }
      }
      continue;
    }

    const attrs = readAttrs(match[3]);
    const style =
      tag === 'b'
        ? { bold: true }
        : tag === 'i'
          ? { italic: true }
          : tag === 'u'
            ? { underline: true }
            : tag === 'color'
              ? { color: attrs.value || undefined }
              : tag === 'size'
                ? { size: Number(attrs.value) || undefined }
                : {};
    stack.push({ tag, style });
  }

  if (last < text.length) {
    runs.push({ text: text.slice(last), style: styleOf(stack) });
  }
  return runs.filter((run) => run.text);
}

// The plain text, for planner rows and previews that must not show the tags.
export const stripRichText = (input) =>
  parseRichText(input)
    .map((run) => run.text)
    .join('');
