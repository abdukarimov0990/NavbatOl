"use client"

import { useState } from "react"
import {
  addDays,
  addMonths,
  addWeeks,
  endOfMonth,
  getDay,
  isBefore,
  isSameDay,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { useNow } from "@/hooks/useToday"
import { SCHEDULE_DAYS, formatDayMonth, getSlots, isoToOffset, toISODate } from "@/lib/schedule"
import { cn } from "@/lib/utils"
import type { Doctor } from "@/types"

const MONTHS = [
  "yanvar", "fevral", "mart", "aprel", "may", "iyun",
  "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr",
]
const WEEKDAYS = ["Dush", "Sesh", "Chor", "Pay", "Jum", "Shan", "Yak"]

export interface CalendarDay {
  iso: string
  offset: number
}

interface MonthCalendarProps {
  doctor: Doctor
  /** Selected ISO date */
  value: string | null
  onChange: (day: CalendarDay) => void
  /** Times the user already booked with this doctor, keyed by ISO date */
  myBookedTimes?: (iso: string) => string[]
  className?: string
}

/**
 * Month calendar in the mobile-app style ("Qabul kunlari"): round day cells,
 * Monday-first, with a "Hafta" toggle for a single-week strip.
 * Any upcoming day inside the schedule window can be selected so the screen can
 * explain why a day has no appointments; past days are disabled.
 */
export function MonthCalendar({ doctor, value, onChange, myBookedTimes, className }: MonthCalendarProps) {
  const now = useNow()
  const [mode, setMode] = useState<"month" | "week">("month")
  const [cursor, setCursor] = useState<Date | null>(null)

  if (!now) {
    return (
      <div className={cn("rounded-3xl bg-white p-4 sm:p-6", className)} aria-busy="true">
        <span className="sr-only">Yuklanmoqda…</span>
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-8 w-16 rounded-full" />
        </div>
        <div className="mt-6 grid grid-cols-7 gap-y-3">
          {Array.from({ length: 35 }, (_, i) => (
            <Skeleton key={i} className="mx-auto size-10 rounded-full sm:size-11" />
          ))}
        </div>
      </div>
    )
  }

  const today = startOfDay(now)
  const lastDay = addDays(today, SCHEDULE_DAYS - 1)
  const selectedDate = value ? startOfDay(parseISO(value)) : null
  const anchor = cursor ?? selectedDate ?? today

  const monthStart = startOfMonth(anchor)
  const weekStart = startOfWeek(anchor, { weekStartsOn: 1 })

  const days: (Date | null)[] = []
  if (mode === "month") {
    const lead = (getDay(monthStart) + 6) % 7
    for (let i = 0; i < lead; i++) days.push(null)
    for (let d = monthStart; !isBefore(endOfMonth(monthStart), d); d = addDays(d, 1)) days.push(d)
  } else {
    for (let i = 0; i < 7; i++) days.push(addDays(weekStart, i))
  }

  const canPrev =
    mode === "month"
      ? isBefore(startOfMonth(today), monthStart)
      : isBefore(startOfWeek(today, { weekStartsOn: 1 }), weekStart)
  const canNext =
    mode === "month"
      ? isBefore(endOfMonth(monthStart), lastDay)
      : isBefore(addDays(weekStart, 6), lastDay)

  const step = (dir: 1 | -1) =>
    setCursor(mode === "month" ? addMonths(monthStart, dir) : addWeeks(weekStart, dir))

  const title = `${MONTHS[(mode === "month" ? monthStart : weekStart).getMonth()]}, ${(mode === "month" ? monthStart : weekStart).getFullYear()}`

  return (
    <div className={cn("rounded-3xl bg-white px-3 pt-4 pb-5 sm:px-6 sm:pt-5 sm:pb-6", className)}>
      <div className="flex items-center gap-2 px-1">
        <button
          type="button"
          onClick={() => step(-1)}
          disabled={!canPrev}
          aria-label={mode === "month" ? "Oldingi oy" : "Oldingi hafta"}
          className="inline-flex size-10 items-center justify-center rounded-full text-neutral-500 hover:bg-secondary disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <p className="flex-1 text-[19px] text-foreground" aria-live="polite">
          {title}
        </p>
        <button
          type="button"
          onClick={() => {
            setMode((m) => (m === "month" ? "week" : "month"))
            setCursor(null)
          }}
          aria-pressed={mode === "week"}
          className="h-8 rounded-xl bg-secondary px-3.5 text-sm font-medium text-neutral-700 hover:bg-brand-100"
        >
          {mode === "month" ? "Hafta" : "Oy"}
        </button>
        <button
          type="button"
          onClick={() => step(1)}
          disabled={!canNext}
          aria-label={mode === "month" ? "Keyingi oy" : "Keyingi hafta"}
          className="inline-flex size-10 items-center justify-center rounded-full text-neutral-500 hover:bg-secondary disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <ChevronRight className="size-5" aria-hidden />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 text-center text-[15px]" aria-hidden>
        {WEEKDAYS.map((w, i) => (
          <span key={w} className={cn("font-medium", i >= 5 ? "text-neutral-400" : "text-neutral-700")}>
            {w}
          </span>
        ))}
      </div>

      <div role="grid" aria-label="Qabul kunlari" className="mt-3 grid grid-cols-7 gap-y-3">
        {days.map((day, i) => {
          if (!day) return <span key={`blank-${i}`} aria-hidden />
          const iso = toISODate(day)
          const offset = isoToOffset(iso, today)
          const past = offset < 0
          const outside = offset >= SCHEDULE_DAYS
          const working = !past && !outside && doctor.availableDays.includes(offset)
          const free =
            working &&
            getSlots(doctor, offset, { now, myBookedTimes: myBookedTimes?.(iso) }).some((s) => s.available)
          const selected = selectedDate ? isSameDay(day, selectedDate) : false
          const isToday = isSameDay(day, today)
          const disabled = past || outside

          return (
            <div key={iso} role="gridcell" className="flex justify-center">
              <button
                type="button"
                disabled={disabled}
                aria-pressed={selected}
                aria-label={`${formatDayMonth(day)}${isToday ? ", bugun" : ""}${
                  disabled ? "" : free ? " — bo‘sh vaqt bor" : working ? " — navbat yo‘q" : " — dam olish kuni"
                }`}
                onClick={() => onChange({ iso, offset })}
                className={cn(
                  "relative flex size-10 items-center justify-center rounded-full border text-[15px] tabular-nums transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/25 sm:size-11",
                  free
                    ? "border-neutral-200 bg-white font-medium text-foreground hover:border-black"
                    : "border-neutral-200 bg-[#ececef] text-neutral-400",
                  !disabled && !free && "hover:bg-[#e2e2e6]",
                  disabled && "cursor-not-allowed",
                  selected && "border-2 border-black text-foreground",
                  selected && free && "bg-black text-white",
                )}
              >
                {day.getDate()}
                {free && !selected && (
                  <span className="absolute bottom-1 size-1 rounded-full bg-success" aria-hidden />
                )}
                {isToday && !selected && (
                  <span className="absolute -top-0.5 right-0 size-2 rounded-full bg-black ring-2 ring-white" aria-hidden />
                )}
              </button>
            </div>
          )
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 px-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded-full border border-neutral-300 bg-white" aria-hidden /> Bo‘sh vaqt bor
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded-full bg-[#ececef]" aria-hidden /> Navbat yo‘q
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-black" aria-hidden /> Bugun
        </span>
      </div>
    </div>
  )
}
