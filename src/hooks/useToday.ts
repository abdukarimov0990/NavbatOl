"use client"

import { useSyncExternalStore } from "react"

let cached: Date | null = null
let cachedMinute = -1

function getSnapshot() {
  const now = Date.now()
  const minute = Math.floor(now / 60_000)
  if (minute !== cachedMinute || !cached) {
    cachedMinute = minute
    cached = new Date(now)
  }
  return cached
}

function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 30_000)
  return () => window.clearInterval(id)
}

/**
 * Current time on the client (refreshed every minute), `null` during prerender
 * and hydration so server and client HTML stay identical.
 */
export function useNow(): Date | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null)
}
