"use client"

import { useRef } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { useNow } from "@/hooks/useToday"
import { formatDayMonth, getScheduleDays, getSlots, weekdayShort, type ScheduleDay } from "@/lib/schedule"
import { cn } from "@/lib/utils"
import type { Doctor } from "@/types"

interface DateSelectorProps {
  doctor: Doctor
  /** Selected ISO date (YYYY-MM-DD) */
  value: string | null
  onChange: (day: ScheduleDay) => void
  days?: number
  className?: string
}

/**
 * Horizontal, scrollable date picker. Only days on which the doctor still has
 * free slots are selectable. Renders a skeleton until the client knows "today".
 */
export function DateSelector({ doctor, value, onChange, days = 14, className }: DateSelectorProps) {
  const now = useNow()
  const scroller = useRef<HTMLDivElement>(null)

  if (!now) {
    return (
      <div className={cn("flex gap-2 overflow-hidden", className)} aria-busy="true">
        {Array.from({ length: 7 }, (_, i) => (
          <Skeleton key={i} className="h-[76px] w-[64px] shrink-0 rounded-full" />
        ))}
      </div>
    )
  }

  const schedule = getScheduleDays(doctor, now, days).map((d) => ({
    ...d,
    available: d.available && getSlots(doctor, d.offset, { now }).some((s) => s.available),
  }))

  const scrollBy = (dir: 1 | -1) => scroller.current?.scrollBy({ left: dir * 240, behavior: "smooth" })

  return (
    <div className={cn("relative", className)}>
      <div
        ref={scroller}
        role="radiogroup"
        aria-label="Qabul sanasi"
        className="no-scrollbar -mx-1 flex snap-x gap-2 overflow-x-auto scroll-smooth px-1 py-1"
      >
        {schedule.map((day) => {
          const selected = value === day.iso
          const label = day.offset === 0 ? "Bugun" : day.offset === 1 ? "Ertaga" : weekdayShort(day.date)
          return (
            <button
              key={day.iso}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={!day.available}
              onClick={() => onChange(day)}
              aria-label={`${label}, ${formatDayMonth(day.date)}${day.available ? "" : " — bo‘sh vaqt yo‘q"}`}
              className={cn(
                "flex h-[76px] w-[64px] shrink-0 snap-start flex-col items-center justify-center rounded-full border text-center transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                selected
                  ? "border-black bg-black text-white"
                  : day.available
                    ? "border-neutral-200 bg-white hover:border-black"
                    : "cursor-not-allowed border-neutral-200 bg-[#ececef] text-neutral-400",
              )}
            >
              <span
                className={cn(
                  "text-[11px] font-medium",
                  selected ? "text-white/85" : day.available ? "text-muted-foreground" : "text-faint",
                )}
              >
                {label}
              </span>
              <span className="mt-0.5 font-heading text-lg leading-none font-semibold">{day.date.getDate()}</span>
              <span className={cn("mt-1 text-[11px]", selected ? "text-white/85" : "text-muted-foreground")}>
                {formatDayMonth(day.date).split("-")[1].slice(0, 3)}
              </span>
            </button>
          )
        })}
      </div>
      <div className="pointer-events-none absolute inset-y-0 -right-1 hidden w-10 bg-gradient-to-l from-white to-transparent sm:block" />
      <div className="mt-2 hidden justify-end gap-1 sm:flex">
        <button
          type="button"
          onClick={() => scrollBy(-1)}
          aria-label="Oldingi kunlar"
          className="inline-flex size-8 items-center justify-center rounded-full border bg-white text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => scrollBy(1)}
          aria-label="Keyingi kunlar"
          className="inline-flex size-8 items-center justify-center rounded-full border bg-white text-muted-foreground hover:text-foreground"
        >
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  )
}
