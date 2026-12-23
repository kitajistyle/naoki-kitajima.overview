export type AgentDef = {
  name: string
  // Full class strings so Tailwind can find them in source
  fill: string
  pill: string
  dot: string
  caret: string
}

export const AGENTS: AgentDef[] = [
  { name: 'Kai', fill: 'fill-[#34d399]', pill: 'bg-[#34d399] text-[#0b0b0f]', dot: 'bg-[#34d399]', caret: 'bg-[#34d399]' },
  { name: 'Bo', fill: 'fill-[#fbbf24]', pill: 'bg-[#fbbf24] text-[#0b0b0f]', dot: 'bg-[#fbbf24]', caret: 'bg-[#fbbf24]' },
  { name: 'Mo', fill: 'fill-[#f43f5e]', pill: 'bg-[#f43f5e] text-white', dot: 'bg-[#f43f5e]', caret: 'bg-[#f43f5e]' },
  { name: 'Cy', fill: 'fill-[#a78bfa]', pill: 'bg-[#a78bfa] text-[#0b0b0f]', dot: 'bg-[#a78bfa]', caret: 'bg-[#a78bfa]' },
  { name: 'Hal', fill: 'fill-[#ef4444]', pill: 'bg-[#ef4444] text-white', dot: 'bg-[#ef4444]', caret: 'bg-[#ef4444]' },
  { name: 'Ivy', fill: 'fill-[#c084fc]', pill: 'bg-[#c084fc] text-[#0b0b0f]', dot: 'bg-[#c084fc]', caret: 'bg-[#c084fc]' },
  { name: 'Hik', fill: 'fill-[#fb923c]', pill: 'bg-[#fb923c] text-[#0b0b0f]', dot: 'bg-[#fb923c]', caret: 'bg-[#fb923c]' },
  { name: 'Ava', fill: 'fill-[#f472b6]', pill: 'bg-[#f472b6] text-[#0b0b0f]', dot: 'bg-[#f472b6]', caret: 'bg-[#f472b6]' },
  { name: 'Rin', fill: 'fill-[#38bdf8]', pill: 'bg-[#38bdf8] text-[#0b0b0f]', dot: 'bg-[#38bdf8]', caret: 'bg-[#38bdf8]' },
  { name: 'Eli', fill: 'fill-[#a3e635]', pill: 'bg-[#a3e635] text-[#0b0b0f]', dot: 'bg-[#a3e635]', caret: 'bg-[#a3e635]' },
  { name: 'Zed', fill: 'fill-[#2dd4bf]', pill: 'bg-[#2dd4bf] text-[#0b0b0f]', dot: 'bg-[#2dd4bf]', caret: 'bg-[#2dd4bf]' },
  { name: 'Pia', fill: 'fill-[#e879f9]', pill: 'bg-[#e879f9] text-[#0b0b0f]', dot: 'bg-[#e879f9]', caret: 'bg-[#e879f9]' },
  { name: 'Noa', fill: 'fill-[#facc15]', pill: 'bg-[#facc15] text-[#0b0b0f]', dot: 'bg-[#facc15]', caret: 'bg-[#facc15]' },
  { name: 'Taz', fill: 'fill-[#60a5fa]', pill: 'bg-[#60a5fa] text-[#0b0b0f]', dot: 'bg-[#60a5fa]', caret: 'bg-[#60a5fa]' },
]
