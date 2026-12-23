import { SWARM_EXCLUDED_PATH, SWARM_SEEN_KEY } from '@/lib/swarm/constants'

// Runs before the body paints. When the cursor-swarm intro is going to play,
// it marks <html> so the page starts visually hidden (the markup is still in
// the HTML for search engines and screen readers). Without JS it never runs,
// and if the intro script never arrives the mark is dropped after 4s.
const script = `(function(){try{var d=document.documentElement;if(${SWARM_EXCLUDED_PATH.toString()}.test(location.pathname))return;if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;if(sessionStorage.getItem(${JSON.stringify(SWARM_SEEN_KEY)}))return;d.setAttribute('data-swarm','pending');setTimeout(function(){if(d.getAttribute('data-swarm')==='pending')d.removeAttribute('data-swarm')},4000)}catch(e){}})()`

export function SwarmPrepaint() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />
}
