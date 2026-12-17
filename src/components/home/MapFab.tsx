import Link from "next/link"
import { Map } from "lucide-react"

export function MapFab() {
  return (
    <Link
      href="/clinics?view=map"
      aria-label="Xaritada ko‘rish"
      className="fixed right-4 bottom-[96px] z-30 flex size-16 items-center justify-center rounded-full bg-black text-white shadow-float transition-transform outline-none hover:scale-105 focus-visible:ring-4 focus-visible:ring-black/25 lg:right-8 lg:bottom-8 no-print"
    >
      <Map className="size-7" strokeWidth={1.75} aria-hidden />
    </Link>
  )
}
