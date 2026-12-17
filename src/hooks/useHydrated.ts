"use client"

import { useSyncExternalStore } from "react"

const subscribe = () => () => {}

/**
 * `false` during prerender and hydration, `true` afterwards.
 * Lets browser-only state (localStorage, current time) render after hydration
 * without mismatches.
 */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
}
