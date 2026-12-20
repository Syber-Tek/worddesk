import React from "react";
import { parseRichText } from "../lib/richText.js";

// Renders the parsed runs as styled spans. Deliberately not innerHTML: only the
// handful of tags the parser understands can have any effect.
export default function RichText({ text }) {
  return (
    <>
      {parseRichText(text).map((run, index) => (
        <span
          key={index}
          style={{
            fontWeight: run.style.bold ? 800 : undefined,
            fontStyle: run.style.italic ? "italic" : undefined,
            textDecoration: run.style.underline ? "underline" : undefined,
            color: run.style.color || undefined,
            fontSize: run.style.size ? `${run.style.size}em` : undefined,
          }}
        >
          {run.text}
        </span>
      ))}
    </>
  );
}
