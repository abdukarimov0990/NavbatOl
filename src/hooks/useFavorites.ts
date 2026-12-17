"use client"

import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

type Kind = "doctor" | "clinic"

interface FavoritesState {
  doctors: string[]
  clinics: string[]
  toggle: (kind: Kind, id: string) => boolean
  remove: (kind: Kind, id: string) => void
}

export const useFavorites = create<FavoritesState>()(
  persist(
    (set, get) => ({
      doctors: [],
      clinics: [],
      toggle: (kind, id) => {
        const key = kind === "doctor" ? "doctors" : "clinics"
        const list = get()[key]
        const added = !list.includes(id)
        set({ [key]: added ? [id, ...list] : list.filter((x) => x !== id) } as Partial<FavoritesState>)
        return added
      },
      remove: (kind, id) => {
        const key = kind === "doctor" ? "doctors" : "clinics"
        set({ [key]: get()[key].filter((x) => x !== id) } as Partial<FavoritesState>)
      },
    }),
    {
      name: "navbatol-favorites",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ doctors: s.doctors, clinics: s.clinics }),
      skipHydration: true,
    },
  ),
)

export function useIsFavorite(kind: Kind, id: string) {
  return useFavorites((s) => (kind === "doctor" ? s.doctors : s.clinics).includes(id))
}
