"use client"

import Link from "next/link"
import { Info, MapPin, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { buttonVariants } from "@/components/ui/button"
import { InstitutionBadge } from "@/components/shared/Badges"
import { Rating } from "@/components/shared/Rating"
import { cn } from "@/lib/utils"
import type { Clinic } from "@/types"

interface ClinicMapProps {
  clinics: Clinic[]
  selectedId?: string | null
  onSelect?: (id: string | null) => void
  /** Single-pin mode for the clinic profile page: no popup card, pin always highlighted */
  single?: boolean
  className?: string
}

/**
 * Stylised placeholder map. NOT a real map — pins use approximate demo
 * positions (clinic.mapPosition, in percent of the canvas).
 */
export function ClinicMap({ clinics, selectedId, onSelect, single, className }: ClinicMapProps) {
  const selected = clinics.find((c) => c.id === selectedId) ?? null

  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-3xl bg-[#eef1f4]",
        className,
      )}
    >
      <MapCanvas />

      {clinics.map((c) => {
        const active = single || c.id === selectedId
        const state = c.ownership === "state"
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => onSelect?.(active && !single ? null : c.id)}
            aria-label={`${c.name} — xaritada`}
            aria-pressed={single ? undefined : active}
            disabled={single}
            className={cn(
              "group absolute z-10 -translate-x-1/2 -translate-y-full outline-none disabled:cursor-default",
              active && "z-20",
            )}
            style={{ left: `${c.mapPosition.x}%`, top: `${c.mapPosition.y}%` }}
          >
            <span
              className={cn(
                "relative flex items-center justify-center rounded-full border-2 border-white shadow-lg transition-transform duration-200 group-hover:scale-110 group-focus-visible:ring-4 group-focus-visible:ring-ring/40",
                state ? "bg-state" : "bg-primary",
                active ? "size-10 scale-110" : "size-8",
              )}
            >
              <MapPin className={cn("text-white", active ? "size-5" : "size-4")} aria-hidden />
              {active && (
                <span
                  className={cn(
                    "absolute inset-0 -z-10 animate-ping rounded-full opacity-30",
                    state ? "bg-state" : "bg-primary",
                  )}
                  aria-hidden
                />
              )}
            </span>
            <span
              className={cn(
                "mx-auto -mt-1 block size-2.5 rotate-45 border-r-2 border-b-2 border-white",
                state ? "bg-state" : "bg-primary",
              )}
              aria-hidden
            />
            {single && (
              <span className="absolute top-full left-1/2 mt-1.5 -translate-x-1/2 rounded-md bg-white px-2 py-1 text-xs font-semibold whitespace-nowrap text-foreground shadow-md">
                {c.name}
              </span>
            )}
          </button>
        )
      })}

      <div className="absolute top-3 left-3 z-30 flex items-center gap-1.5 rounded-lg bg-white/90 px-2.5 py-1.5 text-[11px] font-medium text-slate-600 shadow-sm backdrop-blur">
        <Info className="size-3.5" aria-hidden />
        Demo xarita — joylashuvlar taxminiy
      </div>

      {!single && (
        <div className="absolute right-3 bottom-3 z-30 hidden items-center gap-3 rounded-lg bg-white/90 px-2.5 py-1.5 text-[11px] font-medium text-slate-600 shadow-sm backdrop-blur sm:flex">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-primary" /> Xususiy
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-state" /> Davlat
          </span>
        </div>
      )}

      {!single && (
        <AnimatePresence>
          {selected && (
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.18 }}
              className="absolute inset-x-3 bottom-3 z-40 rounded-2xl border bg-white p-4 shadow-float sm:right-auto sm:w-80"
            >
              <button
                type="button"
                onClick={() => onSelect?.(null)}
                aria-label="Yopish"
                className="absolute top-2.5 right-2.5 inline-flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <X className="size-4" aria-hidden />
              </button>
              <InstitutionBadge type={selected.type} ownership={selected.ownership} />
              <p className="mt-2 pr-6 font-heading font-semibold leading-snug">{selected.name}</p>
              <Rating value={selected.rating} count={selected.reviewCount} className="mt-1" />
              <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
                {selected.city}, {selected.district} · {selected.address}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link href={`/clinics/${selected.slug}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                  Batafsil
                </Link>
                <Link href={`/clinics/${selected.slug}#navbat`} className={buttonVariants({ size: "sm" })}>
                  Navbat olish
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  )
}

/** Abstract city canvas: grid, blocks, roads, a river and a park. Purely decorative. */
function MapCanvas() {
  return (
    <svg
      className="absolute inset-0 size-full"
      viewBox="0 0 800 500"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <defs>
        <pattern id="map-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="#dde6ef" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="800" height="500" fill="url(#map-grid)" />
      {/* blocks */}
      {[
        [60, 40, 120, 70],
        [220, 30, 90, 90],
        [360, 60, 140, 60],
        [560, 40, 100, 80],
        [690, 120, 90, 70],
        [80, 170, 100, 90],
        [430, 170, 120, 70],
        [600, 260, 120, 80],
        [120, 330, 130, 80],
        [300, 380, 110, 70],
        [480, 360, 90, 90],
        [660, 390, 110, 70],
      ].map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx="10" fill="#e3ebf3" />
      ))}
      {/* park */}
      <rect x="250" y="190" width="140" height="110" rx="24" fill="#dcefe3" />
      <circle cx="290" cy="230" r="10" fill="#c7e6d2" />
      <circle cx="340" cy="260" r="14" fill="#c7e6d2" />
      {/* river */}
      <path
        d="M-20 300 C 120 260, 200 340, 330 320 S 560 240, 640 300 S 760 360, 830 330"
        fill="none"
        stroke="#cfe3f6"
        strokeWidth="22"
        strokeLinecap="round"
      />
      {/* main roads */}
      <g fill="none" stroke="#ffffff" strokeLinecap="round">
        <path d="M0 150 H800" strokeWidth="14" />
        <path d="M200 0 V500" strokeWidth="12" />
        <path d="M540 0 C 520 160, 560 330, 520 500" strokeWidth="12" />
        <path d="M0 440 C 220 420, 420 470, 800 400" strokeWidth="10" />
        <path d="M80 0 L 420 500" strokeWidth="8" />
      </g>
      <g fill="none" stroke="#d6e0ea" strokeLinecap="round" strokeDasharray="2 10">
        <path d="M0 150 H800" strokeWidth="2" />
        <path d="M200 0 V500" strokeWidth="2" />
      </g>
    </svg>
  )
}
