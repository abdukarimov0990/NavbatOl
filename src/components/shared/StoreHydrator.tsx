"use client"

import { useEffect, useSyncExternalStore } from "react"
import { useAppointments } from "@/hooks/useAppointments"
import { useAuth } from "@/hooks/useAuth"
import { useFavorites } from "@/hooks/useFavorites"

/** Rehydrates persisted stores after mount so server and first client render match. */
export function StoreHydrator() {
  useEffect(() => {
    void useFavorites.persist.rehydrate()
    void useAppointments.persist.rehydrate()
    void useAuth.persist.rehydrate()

    // Keep state in sync across browser tabs
    const onStorage = (e: StorageEvent) => {
      if (e.key === "navbatol-favorites") void useFavorites.persist.rehydrate()
      if (e.key === "navbatol-appointments") void useAppointments.persist.rehydrate()
      if (e.key === "navbatol-auth") void useAuth.persist.rehydrate()
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [])
  return null
}

type PersistApi = {
  persist: { hasHydrated: () => boolean; onFinishHydration: (fn: () => void) => () => void }
}

/** True once the given persisted store has loaded from localStorage (false during SSR/hydration). */
export function usePersistHydrated(store: PersistApi = useAppointments) {
  return useSyncExternalStore(
    (cb) => store.persist.onFinishHydration(cb),
    () => store.persist.hasHydrated(),
    () => false,
  )
}
