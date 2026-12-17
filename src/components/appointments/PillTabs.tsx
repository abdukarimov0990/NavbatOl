"use client"

import { cn } from "@/lib/utils"

interface PillTabsProps<T extends string> {
  value: T
  onChange: (value: T) => void
  items: { value: T; label: string; count?: number }[]
  label: string
  className?: string
}

/** App-style segmented control: active tab is a black pill, others are white pills. */
export function PillTabs<T extends string>({ value, onChange, items, label, className }: PillTabsProps<T>) {
  return (
    <div className={cn("no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0", className)}>
      <div role="tablist" aria-label={label} className="flex w-max gap-2">
        {items.map((t) => {
          const active = t.value === value
          return (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(t.value)}
              onKeyDown={(e) => {
                const i = items.findIndex((x) => x.value === value)
                if (e.key === "ArrowRight") onChange(items[(i + 1) % items.length].value)
                if (e.key === "ArrowLeft") onChange(items[(i - 1 + items.length) % items.length].value)
              }}
              tabIndex={active ? 0 : -1}
              className={cn(
                "inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[15px] transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/25",
                active ? "bg-black font-medium text-white" : "bg-white text-neutral-600 hover:text-black",
              )}
            >
              {t.label}
              {t.count !== undefined && (
                <span
                  className={cn(
                    "min-w-5 rounded-full px-1.5 text-xs font-semibold tabular-nums",
                    active ? "bg-white/20 text-white" : "bg-secondary text-neutral-500",
                  )}
                >
                  {t.count}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
