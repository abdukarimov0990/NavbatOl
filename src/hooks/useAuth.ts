"use client"

import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

export interface DemoUser {
  phone: string
  loggedInAt: string
}

interface AuthState {
  user: DemoUser | null
  modalOpen: boolean
  login: (phone: string) => void
  logout: () => void
  openLogin: () => void
  setModalOpen: (open: boolean) => void
}

/** Frontend-only demo authentication. No real SMS or backend is involved. */
export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      modalOpen: false,
      login: (phone) => set({ user: { phone, loggedInAt: new Date().toISOString() }, modalOpen: false }),
      logout: () => set({ user: null }),
      openLogin: () => set({ modalOpen: true }),
      setModalOpen: (open) => set({ modalOpen: open }),
    }),
    {
      name: "navbatol-auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ user: s.user }),
      skipHydration: true,
    },
  ),
)

/** The demo OTP code accepted by the login flow. */
export const DEMO_OTP = "123456"
