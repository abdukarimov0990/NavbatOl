"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { CalendarCheck, Heart, House, UserRound } from "lucide-react"
import { cn } from "@/lib/utils"
import { isTabRoute } from "./app-tabs"

const items = [
  { href: "/", label: "Asosiy", Icon: House, match: (p: string) => p === "/" || p === "/doctors" || p === "/clinics" },
  { href: "/appointments", label: "Navbatlarim", Icon: CalendarCheck, match: (p: string) => p.startsWith("/appointments") || p === "/booking/success" },
  { href: "/favorites", label: "Sevimlilar", Icon: Heart, match: (p: string) => p.startsWith("/favorites") },
  { href: "/profile", label: "Profil", Icon: UserRound, match: (p: string) => p.startsWith("/profile") },
]

/** App-style bottom tab bar on small screens; hidden on detail screens that have their own action bar. */
export function MobileNavigation() {
  const pathname = usePathname()
  if (!isTabRoute(pathname)) return null

  return (
    <nav
      aria-label="Pastki menyu"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white pb-[env(safe-area-inset-bottom)] lg:hidden no-print"
    >
      <ul className="mx-auto grid h-[68px] max-w-md grid-cols-4">
        {items.map(({ href, label, Icon, match }) => {
          const active = match(pathname)
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-full flex-col items-center justify-center gap-1 text-[12px] transition-colors",
                  active ? "font-medium text-black" : "text-neutral-400 hover:text-neutral-600",
                )}
              >
                <Icon className="size-[26px]" strokeWidth={active ? 2 : 1.6} aria-hidden />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
