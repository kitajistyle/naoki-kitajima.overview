import { AGENTS, type AgentDef } from './agents'
import { collectLayers } from './collect-layers'
import { createCursor } from './create-cursor'
import { createFrame } from './create-frame'
import { createOverlay } from './create-overlay'
import { measureLines, type Line } from './measure-lines'
import { revealPolygon } from './reveal-polygon'
import { SWARM_SEEN_KEY } from './constants'
import type { Frame, Layer } from './types'

type Phase = 'idle' | 'fly' | 'frame' | 'fill'

type Agent = {
  def: AgentDef
  el: HTMLDivElement
  x: number
  y: number
  fromX: number
  fromY: number
  phase: Phase
  elapsed: number
  duration: number
  layer: Layer | null
  frame: Frame | null
  lines: Line[]
  textWidth: number
  chars: number
  caret: HTMLDivElement | null
  seed: number
}

type Options = { onReplay: () => void }
export type SwarmHandle = { stop: () => void }

const SPEEDS = [1, 2, 4]
const BUILD_LINE_RATIO = 0.8
const IDLE_FINISH_MS = 4000
const MAX_RUN_MS = 90_000

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const easeOut = (t: number) => 1 - (1 - t) ** 3

const restore = (layer: Layer) => {
  layer.el.style.opacity = layer.orig.opacity
  layer.el.style.clipPath = layer.orig.clipPath
  if (!layer.orig.hadStyle && !layer.el.getAttribute('style')) layer.el.removeAttribute('style')
}

// "Cursor swarm" intro: named cursors fly to each layer of the page, frame
// it, fill it and type its text. The page itself is never rebuilt — its
// markup is already there and is only hidden visually (opacity / clip-path)
// until a cursor reveals it. Ending restores every touched style.
export function runSwarm({ onReplay }: Options): SwarmHandle {
  const html = document.documentElement
  const layers = collectLayers()
  const agentCount = Math.min(AGENTS.length, window.innerWidth < 640 ? 8 : 14)
  const defs = AGENTS.slice(0, agentCount)
  const overlay = createOverlay(defs, document.documentElement.scrollHeight)
  const barClass = overlay.bar.className

  try {
    sessionStorage.setItem(SWARM_SEEN_KEY, '1')
  } catch {
    // Private mode etc. — the intro just may show again
  }

  // Hide every layer in the same task that lifts the pre-paint hide, so
  // nothing flashes in between
  for (const layer of layers) layer.el.style.opacity = '0'
  html.dataset.swarm = 'running'
  document.body.append(overlay.root, overlay.bar)

  const measure = (layer: Layer) => {
    const r = layer.el.getBoundingClientRect()
    layer.box = {
      x: r.left + (layer.fixed ? 0 : window.scrollX),
      y: r.top + (layer.fixed ? 0 : window.scrollY),
      w: r.width,
      h: r.height,
    }
  }
  for (const layer of layers) measure(layer)

  const vw = window.innerWidth
  const vh = window.innerHeight
  const agents: Agent[] = defs.map((def, i) => {
    const el = createCursor(def)
    overlay.cursorLayer.append(el)
    // Spawn around the status bar, then fan out
    const x = vw / 2 + (i - agentCount / 2) * 18
    const y = vh - 56 + (i % 3) * 6
    return { def, el, x, y, fromX: x, fromY: y, phase: 'idle', elapsed: 0, duration: 0, layer: null, frame: null, lines: [], textWidth: 0, chars: 0, caret: null, seed: i * 1.7 }
  })

  let speedIndex = 0
  let tour = false
  let done = 0
  let raf = 0
  let ended = false
  let last = performance.now()
  const startedAt = last
  let lastScrollAt = last
  let lastWorkAt = last
  let lastMeasureAt = last
  let pill: HTMLDivElement | null = null
  let pillTimer = 0

  const hostOf = (layer: Layer) => (layer.fixed ? overlay.fixedLayer : overlay.docLayer)
  const viewY = (layer: Layer, scrollY: number) => (layer.fixed ? layer.box.y : layer.box.y - scrollY)

  const placeFrame = (frame: Frame, layer: Layer, w: number, h: number) => {
    frame.root.style.transform = `translate(${layer.box.x}px, ${layer.box.y}px)`
    frame.draw(w, h)
  }

  const finishLayer = (layer: Layer) => {
    layer.state = 'done'
    layer.framed = true
    restore(layer)
    done++
  }

  const releaseAgent = (agent: Agent) => {
    if (agent.caret) agent.caret.remove()
    if (agent.frame) {
      agent.frame.fill.style.opacity = '0'
      agent.frame.root.dataset.settled = ''
    }
    agent.caret = null
    agent.frame = null
    agent.layer = null
    agent.phase = 'idle'
    agent.fromX = agent.x
    agent.fromY = agent.y
    lastWorkAt = performance.now()
  }

  const startFill = (agent: Agent) => {
    const layer = agent.layer
    if (!layer) return
    agent.phase = 'fill'
    agent.elapsed = 0
    if (layer.kind === 'text') {
      agent.lines = measureLines(layer.el)
      agent.textWidth = agent.lines.reduce((sum, line) => sum + (line.r - line.l), 0)
      agent.chars = Math.max(1, (layer.el.textContent ?? '').trim().length)
      agent.duration = clamp(agent.chars * 26, 320, 1500)
      layer.el.style.opacity = layer.orig.opacity
      layer.el.style.clipPath = 'polygon(0 0, 0 0, 0 0)'
      const caret = document.createElement('div')
      caret.className = `absolute top-0 left-0 w-0.5 animate-pulse ${agent.def.caret}`
      hostOf(layer).append(caret)
      agent.caret = caret
    } else {
      agent.duration = layer.kind === 'ui' ? 360 : 480
    }
  }

  const claim = (agent: Agent, layer: Layer) => {
    layer.state = 'active'
    agent.layer = layer
    agent.phase = 'fly'
    agent.elapsed = 0
    agent.fromX = agent.x
    agent.fromY = agent.y
    const scrollY = window.scrollY
    const dist = Math.hypot(layer.box.x - agent.x, viewY(layer, scrollY) - agent.y)
    agent.duration = clamp(dist * 0.7, 220, 600)
  }

  const step = (agent: Agent, dt: number, scrollY: number, now: number) => {
    const layer = agent.layer
    if (agent.phase === 'idle' || !layer) {
      // Park along the build line, drifting a little
      const i = agents.indexOf(agent)
      const restX = ((i + 0.5) / agents.length) * window.innerWidth
      const restY = window.innerHeight * BUILD_LINE_RATIO - 28 + Math.sin(now / 600 + agent.seed) * 6
      const k = 1 - Math.exp(-dt / 400)
      agent.x += (restX - agent.x) * k
      agent.y += (restY - agent.y) * k
      return
    }

    agent.elapsed += dt
    const p = clamp(agent.elapsed / agent.duration, 0, 1)
    const top = viewY(layer, scrollY)

    if (agent.phase === 'fly') {
      const e = easeInOut(p)
      const tx = layer.box.x
      // Slight arc so cursors don't all fly in straight lines
      const arc = Math.sin(Math.PI * p) * 24 * Math.sin(agent.seed)
      agent.x = agent.fromX + (tx - agent.fromX) * e + arc
      agent.y = agent.fromY + (top - agent.fromY) * e
      if (p >= 1) {
        agent.phase = 'frame'
        agent.elapsed = 0
        agent.duration = 320
        const frame = createFrame(layer.path, layer.box, layer.fixed)
        hostOf(layer).append(frame.root)
        layer.frame = frame
        agent.frame = frame
        placeFrame(frame, layer, 0, 0)
      }
      return
    }

    if (agent.phase === 'frame' && agent.frame) {
      const e = easeOut(p)
      placeFrame(agent.frame, layer, layer.box.w * e, layer.box.h * e)
      agent.x = layer.box.x + layer.box.w * e
      agent.y = top + layer.box.h * e
      if (p >= 1) {
        layer.framed = true
        startFill(agent)
      }
      return
    }

    if (agent.phase === 'fill') {
      if (layer.kind === 'text' && agent.caret) {
        const typed = Math.floor(p * agent.chars) / agent.chars
        const reveal = revealPolygon(agent.lines, agent.textWidth * typed)
        layer.el.style.clipPath = reveal.clip
        agent.caret.style.transform = `translate(${layer.box.x + reveal.caretX}px, ${layer.box.y + reveal.caretT}px)`
        agent.caret.style.height = `${reveal.caretB - reveal.caretT}px`
        agent.x = layer.box.x + reveal.caretX + 3
        agent.y = top + reveal.caretB - 4
      } else {
        layer.el.style.opacity = String(easeOut(p))
        if (agent.frame) agent.frame.fill.style.opacity = String(1 - p)
        agent.x = layer.box.x + layer.box.w
        agent.y = top + layer.box.h
      }
      if (p >= 1) {
        finishLayer(layer)
        releaseAgent(agent)
      }
    }
  }

  const render = (scrollY: number) => {
    overlay.docLayer.style.transform = `translate3d(0, ${-scrollY}px, 0)`
    overlay.leftRulerTrack.style.transform = `translate3d(0, ${-scrollY}px, 0)`
    overlay.buildLine.style.transform = `translate3d(0, ${window.innerHeight * BUILD_LINE_RATIO}px, 0)`
    for (const agent of agents) agent.el.style.transform = `translate3d(${agent.x - 1}px, ${agent.y - 1}px, 0)`
    overlay.status.textContent = `${agents.length} agents · ${done} / ${layers.length} layers`
    overlay.progress.style.transform = `scaleX(${layers.length ? done / layers.length : 1})`
  }

  const tick = (now: number) => {
    if (ended) return
    const rawDt = Math.min(64, now - last)
    last = now
    const scrollY = window.scrollY
    const viewH = window.innerHeight
    const buildY = viewH * BUILD_LINE_RATIO

    // Re-measure now and then in case images or fonts moved things
    if (now - lastMeasureAt > 1000) {
      lastMeasureAt = now
      for (const layer of layers) {
        if (layer.state === 'active') continue
        measure(layer)
        if (layer.frame) {
          layer.frame.resize(layer.box.w, layer.box.h)
          placeFrame(layer.frame, layer, layer.box.w, layer.box.h)
        }
      }
    }

    // Collect what is ready: above the build line, parent already framed.
    // Layers scrolled past while waiting appear at once.
    const ready: Layer[] = []
    let active = 0
    for (const layer of layers) {
      if (layer.state === 'active') active++
      if (layer.state !== 'waiting' || (layer.parent && !layer.parent.framed)) continue
      const top = viewY(layer, scrollY)
      if (top + layer.box.h < 0) finishLayer(layer)
      else if (top < buildY) ready.push(layer)
    }

    // A backlog (fast scroll, Tour) makes the swarm hurry
    const boost = ready.length > agents.length * 1.5 ? 2.5 : 1
    const dt = rawDt * SPEEDS[speedIndex] * boost

    let next = 0
    for (const agent of agents) {
      if (agent.phase === 'idle' && next < ready.length) {
        claim(agent, ready[next++])
        active++
      }
      step(agent, dt, scrollY, now)
    }

    if (tour) {
      const atBottom = scrollY + viewH >= document.documentElement.scrollHeight - 2
      if (atBottom) setTour(false)
      else if (ready.length - next === 0 && active < agents.length * 0.6) {
        window.scrollBy(0, (rawDt / 16) * 4 * SPEEDS[speedIndex])
      }
    }

    render(scrollY)

    const idle = active === 0 && ready.length - next === 0
    if (done >= layers.length) {
      if (now - lastWorkAt > 600) end('finished')
      else raf = requestAnimationFrame(tick)
      return
    }
    // Nothing left in view and the visitor isn't scrolling: wrap up
    if ((idle && !tour && now - lastScrollAt > IDLE_FINISH_MS && now - lastWorkAt > 1200) || now - startedAt > MAX_RUN_MS) {
      end('finished')
      return
    }
    raf = requestAnimationFrame(tick)
  }

  const setTour = (on: boolean) => {
    tour = on
    overlay.tour.setAttribute('aria-pressed', String(on))
    overlay.tour.classList.toggle('bg-white/25', on)
    overlay.tour.classList.toggle('text-white', on)
  }

  const onScroll = () => {
    lastScrollAt = performance.now()
  }
  const onUserScroll = () => {
    if (tour) setTour(false)
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      if (!ended) end('stopped')
      else dismissPill()
    }
  }
  const onResize = () => {
    lastMeasureAt = 0
  }

  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('wheel', onUserScroll, { passive: true })
  window.addEventListener('touchstart', onUserScroll, { passive: true })
  window.addEventListener('resize', onResize, { passive: true })
  window.addEventListener('keydown', onKeyDown)
  overlay.tour.addEventListener('click', () => setTour(!tour))
  overlay.speed.addEventListener('click', () => {
    speedIndex = (speedIndex + 1) % SPEEDS.length
    overlay.speed.textContent = `${SPEEDS[speedIndex]}x`
  })
  overlay.close.addEventListener('click', () => end('stopped'))

  const removeListeners = () => {
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('wheel', onUserScroll)
    window.removeEventListener('touchstart', onUserScroll)
    window.removeEventListener('resize', onResize)
  }

  const dismissPill = () => {
    window.clearTimeout(pillTimer)
    window.removeEventListener('keydown', onKeyDown)
    if (!pill) return
    const node = pill
    pill = null
    node.classList.add('opacity-0')
    window.setTimeout(() => node.remove(), 300)
  }

  // After the build, the bar shrinks to a small pill with Replay for a few
  // seconds, then goes away and leaves the page exactly as it was.
  const showPill = (reason: 'finished' | 'stopped') => {
    const node = document.createElement('div')
    node.className = barClass
    node.setAttribute('role', 'region')
    node.setAttribute('aria-label', 'Build animation')
    const text = document.createElement('span')
    text.textContent = reason === 'finished' ? `✓ ${layers.length} layers built` : 'Build stopped'
    const replay = overlay.tour.cloneNode() as HTMLButtonElement
    replay.textContent = 'Replay'
    replay.setAttribute('aria-label', 'Replay the build animation')
    replay.removeAttribute('aria-pressed')
    replay.addEventListener('click', () => {
      dismissPill()
      onReplay()
    })
    const close = overlay.close.cloneNode(true) as HTMLButtonElement
    close.setAttribute('aria-label', 'Close')
    close.addEventListener('click', dismissPill)
    node.append(text, replay, close)
    document.body.append(node)
    pill = node
    pillTimer = window.setTimeout(dismissPill, 8000)
  }

  const end = (reason: 'finished' | 'stopped' | 'abort') => {
    if (ended) return
    ended = true
    cancelAnimationFrame(raf)
    removeListeners()
    for (const agent of agents) agent.caret?.remove()
    for (const layer of layers) {
      if (layer.state !== 'done') finishLayer(layer)
    }
    delete html.dataset.swarm
    const { root, bar } = overlay
    if (reason === 'abort') {
      root.remove()
      bar.remove()
      dismissPill()
      return
    }
    root.classList.add('opacity-0')
    bar.classList.add('opacity-0')
    window.setTimeout(() => {
      root.remove()
      bar.remove()
    }, reason === 'finished' ? 500 : 200)
    showPill(reason)
  }

  render(window.scrollY)
  raf = requestAnimationFrame(tick)

  return { stop: () => end('abort') }
}
