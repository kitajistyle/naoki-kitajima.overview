import type { AgentDef } from './agents'

export type Overlay = {
  root: HTMLDivElement
  docLayer: HTMLDivElement
  fixedLayer: HTMLDivElement
  cursorLayer: HTMLDivElement
  leftRulerTrack: HTMLDivElement
  buildLine: HTMLDivElement
  bar: HTMLDivElement
  status: HTMLSpanElement
  progress: HTMLSpanElement
  tour: HTMLButtonElement
  speed: HTMLButtonElement
  close: HTMLButtonElement
}

const RULER = 'pointer-events-none absolute bg-[#0b0b0f]/55 font-mono text-[9px] leading-none text-white/40'
const BAR_BUTTON =
  'rounded-md bg-white/8 px-2 py-1 text-white/80 transition-colors hover:bg-white/15 focus-visible:outline focus-visible:outline-[#3d8bff]'

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag)
  node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

// Builds the design-tool chrome laid over the page: rulers, the build line,
// layers for frames and cursors, and the status bar. Nothing here takes part
// in the page's layout — everything sits in fixed, clipped containers.
export function createOverlay(agents: AgentDef[], docHeight: number): Overlay {
  const root = el('div', 'pointer-events-none fixed inset-0 z-[60] overflow-hidden transition-opacity duration-500')
  root.setAttribute('aria-hidden', 'true')

  const docLayer = el('div', 'absolute top-0 left-0 will-change-transform')
  const fixedLayer = el('div', 'absolute inset-0')
  const cursorLayer = el('div', 'absolute inset-0')

  // Top ruler: viewport x
  const top = el('div', `${RULER} inset-x-0 top-0 h-4 border-b border-white/10 pl-4`)
  for (let x = 0; x <= 4000; x += 100) {
    const tick = el('span', `absolute bottom-0 w-px bg-white/25 ${x % 200 === 0 ? 'h-2' : 'h-1'}`)
    tick.style.left = `${x}px`
    top.append(tick)
    if (x % 200 === 0) {
      const label = el('span', 'absolute top-0.5 pl-1', String(x))
      label.style.left = `${x}px`
      top.append(label)
    }
  }

  // Left ruler: document y, scrolls with the page
  const left = el('div', `${RULER} inset-y-0 left-0 w-4 border-r border-white/10 pt-4`)
  const leftRulerTrack = el('div', 'absolute inset-x-0 top-0 will-change-transform')
  for (let y = 0; y <= docHeight + 1000; y += 100) {
    const tick = el('span', `absolute right-0 h-px bg-white/25 ${y % 200 === 0 ? 'w-2' : 'w-1'}`)
    tick.style.top = `${y}px`
    leftRulerTrack.append(tick)
    if (y % 200 === 0) {
      const label = el('span', 'absolute left-0.5 origin-top-left -rotate-90 pt-0.5 pl-px', String(y))
      label.style.top = `${y + 24}px`
      leftRulerTrack.append(label)
    }
  }
  left.append(leftRulerTrack)
  const corner = el('div', `${RULER} top-0 left-0 size-4 border-r border-b border-white/10`)

  const buildLine = el('div', 'absolute inset-x-0 top-0 h-px bg-[#ff3b3b]/70 will-change-transform')
  buildLine.append(el('span', 'absolute right-2 bottom-1 font-mono text-[9px] tracking-[0.12em] text-[#ff5a5a]', 'BUILD LINE'))

  root.append(docLayer, fixedLayer, buildLine, top, left, corner, cursorLayer)

  // Status bar — the only interactive part
  const bar = el(
    'div',
    'pointer-events-auto fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-[61] flex max-w-[calc(100vw-1rem)] -translate-x-1/2 items-center gap-2.5 rounded-xl border border-white/10 bg-[#0b0b0f]/90 py-1.5 pr-1.5 pl-3 font-mono text-[11px] whitespace-nowrap text-white/70 shadow-lg shadow-black/40 backdrop-blur transition-opacity duration-300',
  )
  bar.setAttribute('role', 'region')
  bar.setAttribute('aria-label', 'Build animation')

  const dots = el('span', 'hidden items-center sm:flex')
  for (const agent of agents.slice(0, 5)) {
    dots.append(
      el('span', `-ml-1 flex size-4 items-center justify-center rounded-full text-[8px] font-bold text-[#0b0b0f] ring-2 ring-[#0b0b0f] first:ml-0 ${agent.dot}`, agent.name[0]),
    )
  }
  const status = el('span', 'inline-block min-w-[28ch] tabular-nums')
  const track = el('span', 'hidden h-1 w-16 overflow-hidden rounded-full bg-white/10 sm:block')
  const progress = el('span', 'block h-full w-full origin-left scale-x-0 rounded-full bg-[#3d8bff]')
  track.append(progress)

  const tour = el('button', BAR_BUTTON, 'Tour')
  tour.type = 'button'
  tour.setAttribute('aria-pressed', 'false')
  tour.setAttribute('aria-label', 'Scroll through the page while it builds')
  const speed = el('button', `${BAR_BUTTON} tabular-nums`, '1x')
  speed.type = 'button'
  speed.setAttribute('aria-label', 'Change build speed')
  const close = el('button', `${BAR_BUTTON} px-1.5`, '×')
  close.type = 'button'
  close.setAttribute('aria-label', 'Stop the build animation and show the page')

  bar.append(dots, status, track, tour, speed, close)

  return { root, docLayer, fixedLayer, cursorLayer, leftRulerTrack, buildLine, bar, status, progress, tour, speed, close }
}
