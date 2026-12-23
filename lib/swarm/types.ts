export type LayerKind = 'container' | 'text' | 'media' | 'ui'

export type Box = { x: number; y: number; w: number; h: number }

export type Frame = {
  root: HTMLDivElement
  fill: HTMLDivElement
  // Draw the frame at w × h, growing from its top-left corner
  draw: (w: number, h: number) => void
  // The layer was re-measured
  resize: (w: number, h: number) => void
}

export type Layer = {
  el: HTMLElement
  kind: LayerKind
  parent: Layer | null
  // Fixed layers (site header, hero video) live in viewport coordinates
  fixed: boolean
  // Containers get a design-tool path label such as "/works"
  path: string | null
  box: Box
  state: 'waiting' | 'active' | 'done'
  // Children may start once their container's frame is drawn
  framed: boolean
  frame: Frame | null
  orig: { opacity: string; clipPath: string; hadStyle: boolean }
}
