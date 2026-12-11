import type { CSSProperties, ReactNode } from 'react';
import { code, fonts } from '../theme';

/* Hand-tokenized snippets in the site's code theme (shiki vitesse-dark), so
 * they can be typed out character by character. */

export const C = {
  kw: '#4d9375',
  str: '#c98a7d',
  fn: '#80a665',
  punc: '#858585',
  prop: '#b8a965',
  plain: '#dbd7ca',
  dim: '#5e6873',
} as const;

export type Token = [text: string, color: string];
export type Line = Token[];

/** Renders `lines`, revealing only the first `chars` characters of `typedFrom` onward. */
export function Code({
  lines,
  chars = Infinity,
  typedFrom = 0,
  caret = false,
  fontSize = 30,
  style,
}: {
  lines: Line[];
  chars?: number;
  /** Index of the first line that gets typed; earlier lines show in full. */
  typedFrom?: number;
  caret?: boolean;
  fontSize?: number;
  style?: CSSProperties;
}) {
  let budget = chars;
  let caretPlaced = false;
  const rendered: ReactNode[] = lines.map((line, li) => {
    const out: ReactNode[] = [];
    if (li >= typedFrom && budget <= 0 && !caretPlaced) {
      return <div key={li} style={{ minHeight: '1.6em' }} />;
    }
    line.forEach(([text, color], ti) => {
      if (li < typedFrom) {
        out.push(<span key={ti} style={{ color }}>{text}</span>);
        return;
      }
      const shown = text.slice(0, Math.max(0, budget));
      budget -= text.length;
      if (shown) out.push(<span key={ti} style={{ color }}>{shown}</span>);
    });
    if (li >= typedFrom) budget -= 1; // the newline
    const isCaretLine = caret && li >= typedFrom && !caretPlaced && budget < 0;
    if (isCaretLine) caretPlaced = true;
    return (
      <div key={li} style={{ minHeight: '1.6em', whiteSpace: 'pre' }}>
        {out}
        {isCaretLine ? <Caret /> : null}
      </div>
    );
  });

  return (
    <div style={{ fontFamily: fonts.mono, fontSize, lineHeight: 1.6, color: code.ink, ...style }}>{rendered}</div>
  );
}

function Caret() {
  return (
    <span
      style={{
        display: 'inline-block',
        width: '0.55em',
        height: '1.1em',
        verticalAlign: '-0.18em',
        marginLeft: 2,
        background: '#ff6a33',
        borderRadius: 2,
      }}
    />
  );
}

/** Number of typeable characters (including newlines) from `typedFrom` on. */
export function typedLength(lines: Line[], typedFrom = 0) {
  return lines.slice(typedFrom).reduce((n, line) => n + line.reduce((m, [t]) => m + t.length, 0) + 1, 0);
}
