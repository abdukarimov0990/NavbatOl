"use client"

import { Heart } from "lucide-react"
import { motion } from "motion/react"
import { toast } from "sonner"
import { useFavorites, useIsFavorite } from "@/hooks/useFavorites"
import { cn } from "@/lib/utils"

interface FavoriteButtonProps {
  kind: "doctor" | "clinic"
  id: string
  name: string
  className?: string
  variant?: "default" | "overlay"
}

export function FavoriteButton({ kind, id, name, className, variant = "default" }: FavoriteButtonProps) {
  const active = useIsFavorite(kind, id)
  const toggle = useFavorites((s) => s.toggle)

  function onClick(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    const added = toggle(kind, id)
    toast(added ? "Sevimlilarga qo‘shildi" : "Sevimlilardan olib tashlandi", {
      description: name,
      action: added
        ? undefined
        : {
            label: "Qaytarish",
            onClick: () => toggle(kind, id),
          },
    })
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={active ? `${name} — sevimlilardan olib tashlash` : `${name} — sevimlilarga qo‘shish`}
      className={cn(
        "relative z-10 inline-flex size-9 shrink-0 items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
        variant === "overlay"
          ? "size-11 bg-white text-black shadow-[0_2px_10px_rgb(0_0_0/0.12)] hover:bg-white"
          : "bg-secondary text-neutral-700 hover:bg-brand-100",
        active && "text-rose-500",
        className,
      )}
    >
      <motion.span
        key={active ? "on" : "off"}
        initial={{ scale: 0.6 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 18 }}
        className="inline-flex"
      >
        <Heart className={cn(variant === "overlay" ? "size-[22px]" : "size-[18px]", active && "fill-rose-500")} strokeWidth={1.75} aria-hidden />
      </motion.span>
    </button>
  )
}
