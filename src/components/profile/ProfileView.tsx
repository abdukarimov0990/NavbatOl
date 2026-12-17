"use client"

import Link from "next/link"
import {
  Building2,
  CalendarCheck,
  ChevronRight,
  FileText,
  Heart,
  Info,
  Landmark,
  Scissors,
  LifeBuoy,
  LogOut,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { usePersistHydrated } from "@/components/shared/StoreHydrator"
import { useAppointments } from "@/hooks/useAppointments"
import { useAuth } from "@/hooks/useAuth"
import { useFavorites } from "@/hooks/useFavorites"
import { cn, formatPhone } from "@/lib/utils"

const groups = [
  {
    title: "Mening bo‘limlarim",
    items: [
      { href: "/appointments", label: "Navbatlarim", Icon: CalendarCheck, badge: "appointments" as const },
      { href: "/favorites", label: "Sevimlilar", Icon: Heart, badge: "favorites" as const },
    ],
  },
  {
    title: "Muassasalar",
    items: [
      { href: "/clinics?category=medical", label: "Klinikalar", Icon: Building2 },
      { href: "/clinics?category=beauty", label: "Sartaroshxona va salonlar", Icon: Scissors },
      { href: "/clinics?ownership=state", label: "Davlat muassasalari", Icon: Landmark },
    ],
  },
  {
    title: "Ma’lumot",
    items: [
      { href: "/help", label: "Yordam", Icon: LifeBuoy },
      { href: "/about", label: "Platforma haqida", Icon: Info },
      { href: "/contact", label: "Aloqa", Icon: Mail },
      { href: "/terms", label: "Foydalanish shartlari", Icon: FileText },
      { href: "/privacy", label: "Maxfiylik siyosati", Icon: ShieldCheck },
    ],
  },
]

export function ProfileView() {
  const hydrated = usePersistHydrated(useAuth)
  const user = useAuth((s) => s.user)
  const openLogin = useAuth((s) => s.openLogin)
  const logout = useAuth((s) => s.logout)
  const upcoming = useAppointments((s) => s.items.filter((a) => a.status === "upcoming").length)
  const favorites = useFavorites((s) => s.doctors.length + s.clinics.length)
  const badges = { appointments: upcoming, favorites }

  return (
    <div className="space-y-3">
      <section className="rounded-3xl bg-white p-5" aria-label="Hisob">
        {!hydrated ? (
          <div className="flex items-center gap-4" aria-busy="true">
            <Skeleton className="size-16 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
        ) : user ? (
          <div className="flex items-center gap-4">
            <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-mint text-black">
              <UserRound className="size-8" strokeWidth={1.5} aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-semibold tabular-nums">{formatPhone(user.phone)}</p>
              <p className="text-sm text-muted-foreground">Demo hisob</p>
            </div>
            <Button
              variant="outline"
              size="icon"
              aria-label="Chiqish"
              onClick={() => {
                logout()
                toast("Tizimdan chiqdingiz")
              }}
            >
              <LogOut className="size-5" aria-hidden />
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center py-3 text-center">
            <span className="flex size-20 items-center justify-center rounded-full bg-secondary text-neutral-400">
              <UserRound className="size-10" strokeWidth={1.4} aria-hidden />
            </span>
            <p className="mt-4 text-lg font-semibold">Hisobingizga kiring</p>
            <p className="mt-1 max-w-xs text-sm text-muted-foreground">
              Telefon raqamingiz orqali kiring va navbatlaringizni bir joyda boshqaring.
            </p>
            <Button size="lg" className="mt-5 w-full sm:w-64" onClick={openLogin}>
              Kirish
            </Button>
          </div>
        )}
      </section>

      {groups.map((group) => (
        <section key={group.title} className="rounded-3xl bg-white py-2" aria-label={group.title}>
          <h2 className="px-5 pt-3 pb-1 text-sm font-medium text-muted-foreground">{group.title}</h2>
          <ul>
            {group.items.map(({ href, label, Icon, ...rest }) => {
              const count = "badge" in rest && rest.badge ? badges[rest.badge] : 0
              return (
                <li key={href}>
                  <Link
                    href={href}
                    className="flex items-center gap-3.5 px-5 py-3.5 transition-colors hover:bg-secondary/60 focus-visible:bg-secondary/60 focus-visible:outline-none"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-secondary text-black">
                      <Icon className="size-5" strokeWidth={1.75} aria-hidden />
                    </span>
                    <span className="flex-1 text-[16px]">{label}</span>
                    {hydrated && count > 0 && (
                      <span className="min-w-6 rounded-full bg-black px-2 py-0.5 text-center text-xs font-semibold text-white tabular-nums">
                        {count}
                      </span>
                    )}
                    <ChevronRight className={cn("size-5 text-neutral-400")} aria-hidden />
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      ))}

      <p className="flex items-start gap-2 px-2 pt-2 text-xs text-muted-foreground">
        <Info className="mt-px size-3.5 shrink-0" aria-hidden />
        Demo versiya: barcha ma’lumotlar namunaviy, navbatlar va sevimlilar faqat shu brauzerda saqlanadi.
      </p>
    </div>
  )
}
