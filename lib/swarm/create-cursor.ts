import type { AgentDef } from './agents'

const ARROW_PATH = 'M1.5 1.5 L1.5 15.5 L5.4 11.8 L8.1 18 L10.7 16.9 L8.1 10.8 L13.6 10.8 Z'

// Named cursor: an arrow in the agent's color with a name pill.
export function createCursor(agent: AgentDef): HTMLDivElement {
  const root = document.createElement('div')
  root.className = 'absolute top-0 left-0 drop-shadow-[0_2px_3px_rgb(0_0_0/0.35)] will-change-transform'

  const svgNs = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(svgNs, 'svg')
  svg.setAttribute('width', '16')
  svg.setAttribute('height', '20')
  svg.setAttribute('viewBox', '0 0 16 20')
  svg.setAttribute('class', `block ${agent.fill} stroke-white`)
  const path = document.createElementNS(svgNs, 'path')
  path.setAttribute('d', ARROW_PATH)
  path.setAttribute('stroke-width', '1.4')
  path.setAttribute('stroke-linejoin', 'round')
  svg.append(path)

  const pill = document.createElement('span')
  pill.className = `absolute top-4 left-3 rounded-full px-1.5 py-px text-[10px] leading-4 font-semibold whitespace-nowrap ${agent.pill}`
  pill.textContent = agent.name

  root.append(svg, pill)
  return root
}
