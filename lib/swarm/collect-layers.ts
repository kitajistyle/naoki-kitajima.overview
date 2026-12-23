import type { Layer, LayerKind } from './types'

const LEAF_SELECTOR =
  'h1,h2,h3,h4,h5,h6,p,li,dt,dd,blockquote,figcaption,pre,a,button,img,video,iframe,canvas'
const TEXT_TAGS = new Set(['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'P', 'LI', 'DT', 'DD', 'BLOCKQUOTE', 'FIGCAPTION', 'PRE'])
const MEDIA_TAGS = new Set(['IMG', 'VIDEO', 'IFRAME', 'CANVAS'])
const MEDIA_INSIDE = 'img,svg,video,iframe,canvas,input'
const ASCII_SLUG = /^[a-z0-9-]+$/
const SLUG_SPACES = /\s+/g

const isRendered = (el: Element): boolean => {
  const r = el.getBoundingClientRect()
  // sr-only text is 1×1 — nothing to build
  return r.width >= 4 && r.height >= 4
}

const isFixed = (el: Element): boolean => {
  for (let node: Element | null = el; node && node !== document.body; node = node.parentElement) {
    if (getComputedStyle(node).position === 'fixed') return true
  }
  return false
}

const kindOf = (el: HTMLElement): LayerKind => {
  if (MEDIA_TAGS.has(el.tagName)) return 'media'
  const display = getComputedStyle(el).display
  // clip-path typing needs a block box; icons and inline links just fade in
  if (display === 'inline' || el.querySelector(MEDIA_INSIDE)) return 'ui'
  if (TEXT_TAGS.has(el.tagName) || el.tagName === 'A' || el.tagName === 'BUTTON') return 'text'
  return 'ui'
}

const pathOf = (el: HTMLElement, index: number): string => {
  if (el.tagName === 'FOOTER') return '/footer'
  if (el.parentElement === document.body && el.tagName === 'HEADER') return '/header'
  const heading = el.querySelector('h1,h2')
  const slug = heading?.textContent?.trim().toLowerCase().replace(SLUG_SPACES, '-') ?? ''
  if (slug && ASCII_SLUG.test(slug)) return `/${slug}`
  if (heading?.tagName === 'H1') return '/hero'
  return `/section-${index + 1}`
}

const makeLayer = (el: HTMLElement, kind: LayerKind): Layer => ({
  el,
  kind,
  parent: null,
  fixed: false,
  path: null,
  box: { x: 0, y: 0, w: 0, h: 0 },
  state: 'waiting',
  framed: false,
  frame: null,
  orig: { opacity: el.style.opacity, clipPath: el.style.clipPath, hadStyle: el.hasAttribute('style') },
})

// Reads the page into build layers: containers (header, sections, footer)
// first, then the text, media and UI leaves inside them, in document order.
export function collectLayers(): Layer[] {
  const siteHeader = document.querySelector<HTMLElement>('body > header')
  const main = document.querySelector<HTMLElement>('main')
  const footer = document.querySelector<HTMLElement>('body footer')
  const roots = [siteHeader, main, footer].filter((el): el is HTMLElement => el !== null)

  const containerEls = new Set<HTMLElement>()
  if (siteHeader) containerEls.add(siteHeader)
  if (footer) containerEls.add(footer)
  if (main) {
    for (const child of Array.from(main.children)) {
      if (child instanceof HTMLElement && child.tagName !== 'SCRIPT' && isRendered(child)) containerEls.add(child)
    }
    main.querySelectorAll<HTMLElement>('section').forEach((el) => {
      if (isRendered(el)) containerEls.add(el)
    })
  }

  const leafEls = new Set<HTMLElement>()
  for (const root of roots) {
    root.querySelectorAll<HTMLElement>(LEAF_SELECTOR).forEach((el) => {
      if (containerEls.has(el) || !isRendered(el)) return
      // Inline links inside a paragraph are typed together with it
      if (el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.parentElement?.closest('p,li,dt,dd,h1,h2,h3,h4,h5,h6')) return
      leafEls.add(el)
    })
  }
  // Keep the innermost leaves: a card link holding an image and a title
  // becomes an image layer and a title layer
  for (const el of Array.from(leafEls)) {
    for (let node = el.parentElement; node; node = node.parentElement) {
      if (leafEls.has(node)) leafEls.delete(node)
    }
  }

  // Loose text that no leaf covers (a <div> with text) becomes a leaf too
  const leaves = Array.from(leafEls)
  for (const root of roots) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement
      if (!node.textContent?.trim() || !parent || containerEls.has(parent)) continue
      if (leaves.some((leaf) => leaf === parent || leaf.contains(parent) || parent.contains(leaf))) continue
      if (!isRendered(parent)) continue
      leaves.push(parent)
      leafEls.add(parent)
    }
  }

  const layers: Layer[] = []
  const byEl = new Map<HTMLElement, Layer>()
  let containerIndex = 0
  for (const el of containerEls) {
    const layer = makeLayer(el, 'container')
    layer.path = pathOf(el, containerIndex++)
    layers.push(layer)
    byEl.set(el, layer)
  }
  for (const el of leafEls) {
    const layer = makeLayer(el, kindOf(el))
    layers.push(layer)
    byEl.set(el, layer)
  }

  for (const layer of layers) {
    for (let node = layer.el.parentElement; node; node = node.parentElement) {
      const parent = byEl.get(node)
      if (parent && parent.kind === 'container') {
        layer.parent = parent
        break
      }
    }
    layer.fixed = isFixed(layer.el)
  }

  return layers.sort((a, b) =>
    a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
  )
}
