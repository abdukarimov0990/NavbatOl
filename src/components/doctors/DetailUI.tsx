import Link from "next/link"
import { CalendarDays, UserRound } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { Stars } from "@/components/shared/Rating"
import { cn } from "@/lib/utils"
import type { Review } from "@/types"

/** White rounded-3xl section card used on detail screens (doctor, clinic). */
export function DetailCard({
  id,
  title,
  count,
  action,
  className,
  children,
}: {
  id?: string
  title?: string
  count?: number
  action?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={id && title ? `${id}-title` : undefined}
      className={cn("scroll-mt-24 rounded-3xl bg-white p-5 sm:p-6", className)}
    >
      {title && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id={id ? `${id}-title` : undefined} className="text-xl font-semibold">
            {title}
            {count !== undefined && <span className="ml-2 font-normal text-muted-foreground">({count})</span>}
          </h2>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

/** "6 oy", "2 hafta", "3 kun" */
export function relativeAgo(days: number) {
  if (days < 1) return "Bugun"
  if (days < 7) return `${days} kun`
  if (days < 30) return `${Math.floor(days / 7)} hafta`
  return `${Math.floor(days / 30)} oy`
}

/** Review rows exactly like the app: avatar, name, yellow stars + number, time on the right, text below. */
export function ReviewList({ reviews }: { reviews: Review[] }) {
  return (
    <ul className="divide-y divide-border">
      {reviews.map((r) => (
        <li key={r.id} className="py-5 first:pt-0 last:pb-0">
          <div className="flex items-start gap-4">
            <span
              aria-hidden
              className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[#d9dce2] text-white"
            >
              <UserRound className="size-7" fill="currentColor" strokeWidth={0} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <p className="truncate text-[17px] font-medium text-neutral-700">{r.author}</p>
                <span className="shrink-0 text-[15px] text-muted-foreground">{relativeAgo(r.daysAgo)}</span>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <Stars value={r.rating} />
                <span className="text-[15px] font-medium text-neutral-700">{r.rating}</span>
              </div>
            </div>
          </div>
          <p className="mt-3 text-[15px] leading-relaxed text-neutral-700">{r.text}</p>
        </li>
      ))}
    </ul>
  )
}

/** Rating distribution bars (5 → 1). */
export function RatingBreakdown({ rating, count, breakdown }: { rating: number; count: number; breakdown: number[] }) {
  return (
    <div className="mb-6 flex items-center gap-6 rounded-2xl bg-secondary p-4">
      <div className="shrink-0 text-center">
        <p className="text-4xl font-bold">{rating.toFixed(1)}</p>
        <Stars value={rating} className="mt-1" />
        <p className="mt-1 text-xs text-muted-foreground">{count} ta sharh</p>
      </div>
      <ul className="min-w-0 flex-1 space-y-1.5">
        {breakdown.map((pct, i) => (
          <li key={i} className="flex items-center gap-2 text-xs">
            <span className="w-2 text-muted-foreground tabular-nums">{5 - i}</span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white">
              <span className="block h-full rounded-full bg-warning" style={{ width: `${pct}%` }} />
            </span>
            <span className="w-8 text-right text-muted-foreground tabular-nums">{pct}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Fixed full-width black pill CTA at the bottom of mobile detail screens. */
export function FixedBookingBar({ href, label = "Navbat olish" }: { href: string; label?: string }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 bg-gradient-to-t from-background via-background/90 to-transparent px-5 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden no-print">
      <Link
        href={href}
        className={cn(buttonVariants({ size: "lg" }), "pointer-events-auto h-14 w-full text-[17px] font-semibold")}
      >
        <CalendarDays className="size-5" aria-hidden />
        {label}
      </Link>
    </div>
  )
}
