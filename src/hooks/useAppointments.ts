"use client"

import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import type { Appointment } from "@/types"

interface AppointmentsState {
  items: Appointment[]
  add: (appointment: Appointment) => void
  cancel: (id: string) => void
}

export const useAppointments = create<AppointmentsState>()(
  persist(
    (set) => ({
      items: [],
      add: (appointment) => set((s) => ({ items: [appointment, ...s.items] })),
      cancel: (id) =>
        set((s) => ({
          items: s.items.map((a) =>
            a.id === id ? { ...a, status: "cancelled", cancelledAt: new Date().toISOString() } : a,
          ),
        })),
    }),
    {
      name: "navbatol-appointments",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ items: s.items }),
      skipHydration: true,
    },
  ),
)
