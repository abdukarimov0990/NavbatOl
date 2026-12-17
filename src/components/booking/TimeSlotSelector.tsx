"use client"

import { Moon, Sun } from "lucide-react"
import { useAppointments } from "@/hooks/useAppointments"
import { useNow } from "@/hooks/useToday"
import { getSlots } from "@/lib/schedule"
import { cn } from "@/lib/utils"
import type { Doctor } from "@/types"

interface TimeSlotSelectorProps {
  doctor: Doctor
  /** Day offset from today */
  offset: number
  /** ISO date of the selected day — used to exclude slots the user already booked */
  iso: string
  value: string | null
  onChange: (time: string) => void
  className?: string
  /** Grid columns on wide screens */
  dense?: boolean
}

export function TimeSlotSelector({ doctor, offset, iso, value, onChange, className, dense }: TimeSlotSelectorProps) {
  const now = useNow()
  const myBookedTimes = useAppointments((s) =>
    s.items
      .filter((a) => a.doctorId === doctor.id && a.date === iso && a.status !== "cancelled")
      .map((a) => a.time)
      .join(","),
  )
  const slots = getSlots(doctor, offset, { now, myBookedTimes: myBookedTimes ? myBookedTimes.split(",") : [] })

  if (slots.length === 0) {
    return <p className={cn("text-sm text-muted-foreground", className)}>Bu kunda qabul yo‘q.</p>
  }

  const groups = [
    { label: "Ertalab", Icon: Sun, items: slots.filter((s) => Number(s.time.slice(0, 2)) < 13) },
    { label: "Tushdan keyin", Icon: Moon, items: slots.filter((s) => Number(s.time.slice(0, 2)) >= 13) },
  ].filter((g) => g.items.length > 0)

  const freeCount = slots.filter((s) => s.available).length

  return (
    <div className={cn("space-y-4", className)}>
      {freeCount === 0 && (
        <p className="rounded-2xl bg-warning-soft px-4 py-3 text-sm text-amber-800">
          Bu kun uchun barcha vaqtlar band. Boshqa sanani tanlang.
        </p>
      )}
      {groups.map(({ label, Icon, items }) => (
        <div key={label}>
          <p className="mb-2.5 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Icon className="size-3.5" aria-hidden /> {label}
          </p>
          <div
            role="radiogroup"
            aria-label={`${label} — bo‘sh vaqtlar`}
            className={cn("grid grid-cols-4 gap-2", dense ? "sm:grid-cols-4" : "sm:grid-cols-5 lg:grid-cols-6")}
          >
            {items.map((slot) => {
              const selected = value === slot.time
              return (
                <button
                  key={slot.time}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={!slot.available}
                  onClick={() => onChange(slot.time)}
                  title={
                    slot.reason === "mine"
                      ? "Siz bu vaqtga allaqachon yozilgansiz"
                      : slot.reason === "past"
                        ? "Vaqt o‘tib ketgan"
                        : slot.reason === "taken"
                          ? "Band"
                          : undefined
                  }
                  className={cn(
                    "h-11 rounded-full border text-[15px] font-medium tabular-nums transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                    selected
                      ? "border-black bg-black text-white"
                      : slot.available
                        ? "border-neutral-200 bg-white text-foreground hover:border-black"
                        : "cursor-not-allowed border-transparent bg-[#ececef] text-neutral-400 line-through decoration-neutral-400/70",
                  )}
                >
                  {slot.time}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
