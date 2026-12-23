import type { Box, Frame } from './types'

const RULER_SIZE = 16
const HEADER_CLEARANCE = 92
const LINE = 'absolute top-0 left-0 origin-top-left bg-[#3d8bff] transition-opacity duration-500 group-data-[settled]/frame:opacity-35'
const HANDLE =
  'absolute top-0 left-0 size-[5px] border border-[#3d8bff] bg-white transition-opacity duration-300 group-data-[settled]/frame:opacity-0'

const span = (className: string) => {
  const node = document.createElement('span')
  node.className = className
  return node
}

// Selection frame drawn by a cursor: thin blue box, corner handles,
// a size pill underneath and, for sections, a "/path - W x auto" label.
// Every moving part is placed with transforms only, so growing the frame
// never registers as a layout shift.
export function createFrame(path: string | null, box: Box, fixed: boolean): Frame {
  const full = { w: box.w, h: box.h }
  const root = document.createElement('div')
  root.className = 'group/frame absolute top-0 left-0 size-0'

  const fill = document.createElement('div')
  fill.className = 'absolute top-0 left-0 origin-top-left bg-[#3d8bff]/12 opacity-0'
  const top = span(`${LINE} h-px`)
  const bottom = span(`${LINE} h-px`)
  const left = span(`${LINE} w-px`)
  const right = span(`${LINE} w-px`)
  const handles = [span(HANDLE), span(HANDLE), span(HANDLE), span(HANDLE)]
  const size = span(
    'absolute top-0 left-0 rounded-full bg-[#3d8bff] px-1.5 py-px font-mono text-[10px] leading-4 whitespace-nowrap text-white tabular-nums transition-opacity duration-300 group-data-[settled]/frame:opacity-0',
  )
  root.append(fill, top, bottom, left, right, ...handles, size)

  if (path) {
    const label = span(
      'absolute top-0 left-0 rounded-sm bg-[#0b0b0f]/60 px-1 font-mono text-[10px] leading-4 whitespace-nowrap text-white/70 transition-opacity duration-500 group-data-[settled]/frame:opacity-60',
    )
    label.textContent = `${path} - ${Math.round(box.w)} x auto`
    // Above the frame, but clear of the rulers along the top and left
    // edges; a section at the very top labels itself below the site header
    const x = box.x < RULER_SIZE ? RULER_SIZE - box.x + 2 : 0
    const y = box.y >= RULER_SIZE * 2 ? -20 : fixed ? 4 : HEADER_CLEARANCE - box.y
    label.style.transform = `translate(${x}px, ${y}px)`
    root.append(label)
  }

  const resize = (w: number, h: number) => {
    full.w = w
    full.h = h
    fill.style.width = `${w}px`
    fill.style.height = `${h}px`
    for (const line of [top, bottom]) line.style.width = `${w}px`
    for (const line of [left, right]) line.style.height = `${h}px`
  }

  const draw = (w: number, h: number) => {
    const sx = full.w ? w / full.w : 0
    const sy = full.h ? h / full.h : 0
    fill.style.transform = `scale(${sx}, ${sy})`
    top.style.transform = `scaleX(${sx})`
    bottom.style.transform = `translateY(${h - 1}px) scaleX(${sx})`
    left.style.transform = `scaleY(${sy})`
    right.style.transform = `translateX(${w - 1}px) scaleY(${sy})`
    const corners = [[0, 0], [w, 0], [0, h], [w, h]]
    handles.forEach((handle, i) => {
      handle.style.transform = `translate(${corners[i][0] - 3}px, ${corners[i][1] - 3}px)`
    })
    size.style.transform = `translate(calc(${w / 2}px - 50%), ${h + 6}px)`
    size.textContent = `${Math.round(w)} × ${Math.round(h)}`
    // Too small to read while the frame is just starting
    size.classList.toggle('invisible', w < 24)
  }

  resize(full.w, full.h)
  return { root, fill, draw, resize }
}
