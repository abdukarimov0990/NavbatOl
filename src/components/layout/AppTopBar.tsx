"use client"

import { useRouter } from "next/navigation"
import { ChevronLeft } from "lucide-react"
import { cn } from "@/lib/utils"

interface AppTopBarProps {
  title: string
  /** Where to go when there is no history to return to */
  fallbackHref?: string
  right?: React.ReactNode
  className?: string
  /** Also show on desktop (default: mobile only) */
  always?: boolean
}

/** Mobile screen header: back chevron, bold title, optional action on the right. */
export function AppTopBar({ title, fallbackHref = "/", right, className, always }: AppTopBarProps) {
  const router = useRouter()
  return (
    <div
      className={cn(
        "sticky top-0 z-40 flex h-16 items-center gap-3 bg-white px-3 no-print",
        !always && "lg:hidden",
        className,
      )}
    >
      <button
        type="button"
        aria-label="Orqaga"
        onClick={() => (window.history.length > 1 ? router.back() : router.push(fallbackHref))}
        className="inline-flex size-10 items-center justify-center rounded-full text-black hover:bg-secondary"
      >
        <ChevronLeft className="size-7" strokeWidth={2} aria-hidden />
      </button>
      <h1 className="min-w-0 flex-1 truncate text-lg font-semibold">{title}</h1>
      {right && <div className="flex items-center">{right}</div>}
    </div>
  )
}
