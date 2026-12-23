'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import type { SwarmHandle } from '@/lib/swarm/run-swarm'

// Starts the cursor-swarm intro when SwarmPrepaint marked the page for it.
// The engine is loaded only then, so repeat visits don't pay for it.
// Navigating away mid-build stops it and shows the page.
export function CursorSwarm() {
  const pathname = usePathname()

  useEffect(() => {
    let cancelled = false
    let handle: SwarmHandle | null = null

    const start = () => {
      import('@/lib/swarm/run-swarm').then(({ runSwarm }) => {
        if (cancelled) return
        handle?.stop()
        handle = runSwarm({ onReplay: start })
      }).catch(() => {
        // Engine failed to load — just show the page
        if (document.documentElement.dataset.swarm === 'pending') delete document.documentElement.dataset.swarm
      })
    }

    if (document.documentElement.dataset.swarm === 'pending') start()

    return () => {
      cancelled = true
      handle?.stop()
    }
  }, [pathname])

  return null
}
