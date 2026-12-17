import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

interface RatingProps {
  value: number
  count?: number
  size?: "sm" | "md"
  className?: string
  /** Show the review count as "(124)" next to the pill */
  showCount?: boolean
}

/** Mint pill "★ 4.9" followed by a muted "(124)" — as in the mobile app. */
export function Rating({ value, count, size = "sm", className, showCount = true }: RatingProps) {
  return (
    <span
      className={cn("inline-flex items-center gap-1.5", className)}
      aria-label={`Reyting ${value.toFixed(1)} / 5${count !== undefined ? `, ${count} ta sharh` : ""}`}
    >
      <RatingPill value={value} size={size} />
      {showCount && count !== undefined && (
        <span className={cn("text-muted-foreground", size === "sm" ? "text-sm" : "text-base")}>({count})</span>
      )}
    </span>
  )
}

export function RatingPill({ value, size = "sm", className }: { value: number; size?: "sm" | "md"; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex items-center gap-1 rounded-lg bg-mint font-semibold text-black",
        size === "sm" ? "h-6 px-2 text-[13px]" : "h-8 px-2.5 text-[15px]",
        className,
      )}
    >
      <Star className={cn("fill-black text-black", size === "sm" ? "size-3" : "size-3.5")} />
      {value.toFixed(1)}
    </span>
  )
}

/** Five-star row used in reviews */
export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`${value} yulduz`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden
          className={cn("size-4", i < Math.round(value) ? "fill-warning text-warning" : "fill-muted text-muted")}
        />
      ))}
    </span>
  )
}
