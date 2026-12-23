export type Line = { l: number; t: number; r: number; b: number }

// Line boxes of an element's text, relative to its border box. Used to
// reveal the text line by line like a typewriter.
export function measureLines(el: HTMLElement): Line[] {
  const box = el.getBoundingClientRect()
  const range = document.createRange()
  range.selectNodeContents(el)
  const rects = Array.from(range.getClientRects())
    .filter((r) => r.width > 0 && r.height > 0)
    .sort((a, b) => a.top - b.top || a.left - b.left)

  const lines: Line[] = []
  for (const r of rects) {
    const t = r.top - box.top
    const b = r.bottom - box.top
    const last = lines.at(-1)
    if (last && t < last.b - (last.b - last.t) / 2) {
      last.l = Math.min(last.l, r.left - box.left)
      last.r = Math.max(last.r, r.right - box.left)
      last.t = Math.min(last.t, t)
      last.b = Math.max(last.b, b)
    } else {
      lines.push({ l: r.left - box.left, t, r: r.right - box.left, b })
    }
  }
  if (lines.length === 0) lines.push({ l: 0, t: 0, r: box.width, b: box.height })

  // Make the stack seamless so the clip polygon has no gaps between lines
  for (let i = 1; i < lines.length; i++) lines[i].t = lines[i - 1].b
  lines[0].t = Math.min(lines[0].t, 0) - 2
  lines[lines.length - 1].b = Math.max(lines[lines.length - 1].b, box.height) + 2
  return lines
}
