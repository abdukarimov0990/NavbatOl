"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import {
  CalendarCheck,
  ChevronDown,
  Heart,
  LogOut,
  UserRound,
  Building2,
  FlaskConical,
  ScanLine,
  Hospital,
  Scissors,
  Sparkles,
} from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { isTabRoute } from "./app-tabs"
import { Logo } from "./Logo"
import { useAuth } from "@/hooks/useAuth"
import { useFavorites } from "@/hooks/useFavorites"
import { useAppointments } from "@/hooks/useAppointments"
import { useNow } from "@/hooks/useToday"
import { getAppointmentStatus } from "@/lib/schedule"
import { useRouter, useSearchParams } from "next/navigation"
import { cn, formatPhone } from "@/lib/utils"
import { toast } from "sonner"

export const mainNav = [
  { href: "/", label: "Bosh sahifa" },
  { href: "/doctors", label: "Mutaxassislar" },
  { href: "/clinics", label: "Muassasalar" },
  { href: "/clinics?category=beauty", label: "Salonlar" },
  { href: "/clinics?ownership=state", label: "Davlat muassasalari" },
] as const

const clinicMenu = [
  { href: "/clinics?type=private-clinic", label: "Xususiy klinikalar", Icon: Building2 },
  { href: "/clinics?type=barbershop", label: "Sartaroshxonalar", Icon: Scissors },
  { href: "/clinics?type=beauty-salon", label: "Go‘zallik salonlari", Icon: Sparkles },
  { href: "/clinics?type=diagnostic-center", label: "Diagnostika markazlari", Icon: ScanLine },
  { href: "/clinics?type=laboratory", label: "Laboratoriyalar", Icon: FlaskConical },
  { href: "/clinics?ownership=state", label: "Davlat muassasalari", Icon: Hospital },
]

function isActive(pathname: string, params: URLSearchParams, href: string) {
  const path = href.split("?")[0]
  const isClinics = pathname === "/clinics" || pathname.startsWith("/clinics/")
  const special = params.get("ownership") === "state" || params.get("category") === "beauty"
  if (href.includes("ownership=state")) return pathname === "/clinics" && params.get("ownership") === "state"
  if (href.includes("category=beauty")) return pathname === "/clinics" && params.get("category") === "beauty"
  if (path === "/clinics") return isClinics && !special
  if (path === "/") return pathname === "/"
  return pathname === path || pathname.startsWith(`${path}/`)
}

/** Reads the URL (incl. ?ownership=) to mark the active link; lives in Suspense so the nav stays prerendered. */
function ActiveMarker({ href }: { href: string }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  if (!isActive(pathname, new URLSearchParams(searchParams.toString()), href)) return null
  return <span data-active className="absolute inset-x-3 -bottom-[17px] h-0.5 rounded-full bg-black" />
}

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const [scrolled, setScrolled] = useState(false)
  const user = useAuth((s) => s.user)
  const openLogin = useAuth((s) => s.openLogin)
  const logout = useAuth((s) => s.logout)
  const favCount = useFavorites((s) => s.doctors.length + s.clinics.length)
  const appointments = useAppointments((s) => s.items)
  const now = useNow()
  const upcomingCount = now ? appointments.filter((a) => getAppointmentStatus(a, now) === "upcoming").length : 0

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b transition-[background-color,border-color,box-shadow] duration-300 no-print",
        !isTabRoute(pathname) && "hidden lg:block",
        scrolled
          ? "border-border bg-background/90 backdrop-blur-xl"
          : "border-transparent bg-background",
      )}
    >
      <div className="container-page flex h-[72px] items-center justify-between gap-4">
        <div className="flex items-center gap-10">
          <Logo />
          <nav aria-label="Asosiy menyu" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {mainNav.map((item) =>
                item.href === "/clinics" ? (
                  <li key={item.href} className="flex items-center">
                    <NavLink href={item.href}>
                      {item.label}
                    </NavLink>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        aria-label="Muassasa turlari"
                        className="-ml-2 inline-flex size-7 items-center justify-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40"
                      >
                        <ChevronDown className="size-4" aria-hidden />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-60 p-1.5">
                        {clinicMenu.map(({ href, label, Icon }) => (
                          <DropdownMenuItem key={href} className="gap-2.5 py-2" onClick={() => router.push(href)}>
                            <Icon className="size-4 text-muted-foreground" aria-hidden />
                            {label}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </li>
                ) : (
                  <li key={item.href}>
                    <NavLink href={item.href}>
                      {item.label}
                    </NavLink>
                  </li>
                ),
              )}
            </ul>
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/favorites"
            aria-label={`Sevimlilar${favCount ? `, ${favCount} ta` : ""}`}
            className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "relative hidden rounded-full lg:inline-flex")}
          >
            <Heart className="size-5" aria-hidden />
            {favCount > 0 && (
              <span className="absolute top-1 right-1 flex min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] leading-4 font-semibold text-white">
                {favCount}
              </span>
            )}
          </Link>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "hidden rounded-full pr-3 pl-1.5 lg:inline-flex",
                )}
              >
                <span className="flex size-7 items-center justify-center rounded-full bg-brand-50 text-primary">
                  <UserRound className="size-4" aria-hidden />
                </span>
                <span className="hidden md:inline">Profil</span>
                <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60 p-1.5">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="px-2 py-1.5">
                    <span className="block text-xs text-muted-foreground">Demo hisob</span>
                    <span className="block text-sm font-medium text-foreground">{formatPhone(user.phone)}</span>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="gap-2.5 py-2" onClick={() => router.push("/appointments")}>
                  <CalendarCheck className="size-4" aria-hidden /> Navbatlarim
                  {upcomingCount > 0 && (
                    <span className="ml-auto rounded-full bg-brand-50 px-1.5 text-xs font-semibold text-primary">
                      {upcomingCount}
                    </span>
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2.5 py-2" onClick={() => router.push("/favorites")}>
                  <Heart className="size-4" aria-hidden /> Sevimlilar
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  className="gap-2.5 py-2"
                  onClick={() => {
                    logout()
                    toast("Tizimdan chiqdingiz")
                  }}
                >
                  <LogOut className="size-4" aria-hidden /> Chiqish
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button variant="ghost" className="hidden lg:inline-flex" onClick={openLogin}>
              Kirish
            </Button>
          )}

          <Link href="/doctors" className={cn(buttonVariants(), "hidden lg:inline-flex")}>
            <CalendarCheck aria-hidden />
            Navbat olish
          </Link>

        </div>
      </div>

    </header>
  )
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="relative rounded-lg px-3 py-2 text-[15px] font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40 has-data-active:text-foreground"
    >
      {children}
      <Suspense fallback={null}>
        <ActiveMarker href={href} />
      </Suspense>
    </Link>
  )
}
