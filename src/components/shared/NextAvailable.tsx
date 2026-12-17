"use client"

import { CalendarClock } from "lucide-react"
import { useNow } from "@/hooks/useToday"
import { formatRelativeDay, getNextAvailable } from "@/lib/schedule"
import { addDays } from "date-fns"
import { cn } from "@/lib/utils"
import type { Doctor } from "@/types"

/** "Bugun, 14:30" — first free slot of a doctor (or of several doctors). */
export function useNextAvailableLabel(doctors: Doctor[]) {
  const now = useNow()
  let best: { offset: number; time: string } | null = null
  for (const d of doctors) {
    const next = getNextAvailable(d, now)
    if (next && (!best || next.offset < best.offset || (next.offset === best.offset && next.time < best.time))) best = next
  }
  if (!best) return null
  // Before hydration we only know relative offsets — "Bugun"/"Ertaga" are still exact.
  if (!now) {
    if (best.offset === 0) return `Bugun, ${best.time}`
    if (best.offset === 1) return `Ertaga, ${best.time}`
    return `${best.offset} kundan so‘ng, ${best.time}`
  }
  return `${formatRelativeDay(addDays(now, best.offset), now)}, ${best.time}`
}

export function NextAvailable({
  doctors,
  className,
  compact,
}: {
  doctors: Doctor[]
  className?: string
  compact?: boolean
}) {
  const label = useNextAvailableLabel(doctors)
  if (!label) {
    return <span className={cn("text-sm text-muted-foreground", className)}>Bo‘sh vaqt yo‘q</span>
  }
  const soon = label.startsWith("Bugun")
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-sm font-medium",
        soon ? "text-success" : "text-foreground",
        className,
      )}
    >
      {compact ? (
        <span className={cn("size-2 rounded-full", soon ? "bg-success" : "bg-primary")} aria-hidden />
      ) : (
        <CalendarClock className="size-4" aria-hidden />
      )}
      {label}
    </span>
  )
}
