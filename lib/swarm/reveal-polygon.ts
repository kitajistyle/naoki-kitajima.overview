import type { Line } from './measure-lines'

export type Reveal = { clip: string; caretX: number; caretT: number; caretB: number }

// clip-path polygon that shows the first `width` px of text, reading the
// lines top to bottom: full lines above, a partial line at the caret.
export function revealPolygon(lines: Line[], width: number): Reveal {
  const shown: Line[] = []
  let rest = width
  for (const line of lines) {
    if (rest <= 0) break
    const w = Math.min(line.r - line.l, rest)
    shown.push({ l: line.l - 2, t: line.t, r: line.l + w + 2, b: line.b })
    rest -= line.r - line.l
  }
  const caret = shown.at(-1) ?? { l: lines[0].l, t: lines[0].t, r: lines[0].l, b: lines[0].b }
  if (shown.length === 0) {
    return { clip: 'polygon(0 0, 0 0, 0 0)', caretX: caret.l, caretT: caret.t, caretB: caret.b }
  }

  const right = shown.flatMap((s) => [`${s.r}px ${s.t}px`, `${s.r}px ${s.b}px`])
  const left = shown.slice().reverse().flatMap((s) => [`${s.l}px ${s.b}px`, `${s.l}px ${s.t}px`])
  return {
    clip: `polygon(${[...right, ...left].join(', ')})`,
    caretX: caret.r - 2,
    caretT: caret.t,
    caretB: caret.b,
  }
}
