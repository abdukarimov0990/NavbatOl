"use client"

import { Share2 } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

export function ShareButton({
  title,
  className,
  variant = "default",
}: {
  title: string
  className?: string
  variant?: "default" | "bar"
}) {
  async function onClick() {
    const url = window.location.href
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ title, url })
        return
      }
      await navigator.clipboard.writeText(url)
      toast.success("Havola nusxalandi", { description: url })
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") toast.error("Havolani nusxalab bo‘lmadi")
    }
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Ulashish"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
        variant === "bar"
          ? "size-10 text-black hover:bg-secondary"
          : "size-11 bg-secondary text-neutral-700 hover:bg-brand-100",
        className,
      )}
    >
      <Share2 className={variant === "bar" ? "size-6" : "size-[18px]"} strokeWidth={variant === "bar" ? 2 : 1.75} aria-hidden />
    </button>
  )
}
