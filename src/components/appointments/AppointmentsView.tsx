"use client"

import { useState } from "react"
import { flushSync } from "react-dom"
import Link from "next/link"
import { AnimatePresence, motion } from "motion/react"
import { CalendarX2, Info, Search } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { PillTabs } from "./PillTabs"
import { EmptyState } from "@/components/shared/EmptyState"
import { usePersistHydrated } from "@/components/shared/StoreHydrator"
import { AppointmentCard } from "./AppointmentCard"
import { AppointmentTicket } from "./AppointmentTicket"
import { useAppointments } from "@/hooks/useAppointments"
import { useNow } from "@/hooks/useToday"
import { appointmentDateTime, getAppointmentStatus } from "@/lib/schedule"
import type { Appointment, AppointmentStatus } from "@/types"

type Tab = "all" | AppointmentStatus

const TABS: { value: Tab; label: string }[] = [
  { value: "all", label: "Barchasi" },
  { value: "upcoming", label: "Kutilayotgan" },
  { value: "completed", label: "Yakunlangan" },
  { value: "cancelled", label: "Bekor qilingan" },
]

const EMPTY: Record<Tab, { title: string; description: string }> = {
  all: {
    title: "Hozircha navbatlar yo‘q",
    description: "Shifokor yoki klinikani tanlang va bir necha daqiqada online navbat oling.",
  },
  upcoming: { title: "Kutilayotgan navbatlar yo‘q", description: "Yangi qabulga yozilish uchun shifokor toping." },
  completed: { title: "Yakunlangan navbatlar yo‘q", description: "Vaqti o‘tgan qabullar shu yerda ko‘rinadi." },
  cancelled: { title: "Bekor qilingan navbatlar yo‘q", description: "Siz bekor qilgan navbatlar shu yerda ko‘rinadi." },
}

export function AppointmentsView() {
  const hydrated = usePersistHydrated(useAppointments)
  const items = useAppointments((s) => s.items)
  const now = useNow()
  const [tab, setTab] = useState<Tab>("all")
  const [printing, setPrinting] = useState<{ appointment: Appointment; status: AppointmentStatus } | null>(null)

  if (!hydrated) {
    return (
      <div className="mt-6 space-y-3" aria-busy="true">
        <span className="sr-only">Yuklanmoqda…</span>
        <Skeleton className="h-11 w-full max-w-lg rounded-full bg-white" />
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-44 w-full rounded-3xl bg-white" />
        ))}
      </div>
    )
  }

  const withStatus = items.map((a) => ({ appointment: a, status: getAppointmentStatus(a, now) }))
  const counts: Record<Tab, number> = {
    all: withStatus.length,
    upcoming: withStatus.filter((x) => x.status === "upcoming").length,
    completed: withStatus.filter((x) => x.status === "completed").length,
    cancelled: withStatus.filter((x) => x.status === "cancelled").length,
  }

  const time = (a: Appointment) => appointmentDateTime(a).getTime()
  const visible = withStatus
    .filter((x) => tab === "all" || x.status === tab)
    .sort((x, y) => {
      if (x.status === "upcoming" && y.status === "upcoming") return time(x.appointment) - time(y.appointment)
      if (x.status === "upcoming") return -1
      if (y.status === "upcoming") return 1
      return time(y.appointment) - time(x.appointment)
    })

  function print(appointment: Appointment) {
    flushSync(() => setPrinting({ appointment, status: getAppointmentStatus(appointment, now) }))
    window.print()
  }

  return (
    <>
      {items.length === 0 ? (
        <EmptyState
          className="mt-6 rounded-3xl border-0 bg-white"
          icon={CalendarX2}
          title={EMPTY.all.title}
          description={EMPTY.all.description}
          action={
            <>
              <Link href="/doctors" className={buttonVariants()}>
                <Search aria-hidden /> Mutaxassis topish
              </Link>
              <Link href="/clinics" className={buttonVariants({ variant: "outline" })}>
                Klinikalarni ko‘rish
              </Link>
            </>
          }
        />
      ) : (
        <>
          <PillTabs
            className="mt-6"
            label="Navbatlar holati"
            value={tab}
            onChange={setTab}
            items={TABS.map((t) => ({ ...t, count: counts[t.value] }))}
          />

          <div className="mt-4">
            {visible.length === 0 ? (
              <EmptyState
                className="rounded-3xl border-0 bg-white"
                icon={CalendarX2}
                title={EMPTY[tab].title}
                description={EMPTY[tab].description}
                action={
                  <Link href="/doctors" className={buttonVariants()}>
                    Mutaxassis topish
                  </Link>
                }
              />
            ) : (
              <motion.ul layout className="space-y-3">
                <AnimatePresence initial={false}>
                  {visible.map(({ appointment, status }) => (
                    <motion.li
                      key={appointment.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.2 }}
                    >
                      <AppointmentCard appointment={appointment} status={status} onPrint={print} />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </motion.ul>
            )}
          </div>

          <p className="mt-6 flex items-start gap-2 text-sm text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            Demo rejim: navbatlar faqat shu brauzerda (localStorage) saqlanadi va muassasalarga yuborilmaydi.
          </p>
        </>
      )}

      {printing && (
        <div className="hidden print:block">
          <AppointmentTicket appointment={printing.appointment} status={printing.status} className="print-area" />
        </div>
      )}
    </>
  )
}
