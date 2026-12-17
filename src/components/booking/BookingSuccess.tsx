"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { motion } from "motion/react"
import { CalendarCheck, CalendarPlus, CalendarX2, Copy, House, Printer } from "lucide-react"
import { toast } from "sonner"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/shared/EmptyState"
import { usePersistHydrated } from "@/components/shared/StoreHydrator"
import { AppointmentTicket } from "@/components/appointments/AppointmentTicket"
import { downloadIcs } from "@/components/appointments/calendar"
import { useAppointments } from "@/hooks/useAppointments"
import { useNow } from "@/hooks/useToday"
import { getAppointmentStatus } from "@/lib/schedule"
import { cn } from "@/lib/utils"

export function BookingSuccess() {
  const id = useSearchParams().get("id")
  const hydrated = usePersistHydrated(useAppointments)
  const now = useNow()
  const appointment = useAppointments((s) => s.items.find((a) => a.id === id))

  if (!hydrated) return <BookingSuccessSkeleton />

  if (!appointment) {
    return (
      <EmptyState
        className="rounded-3xl border-0 bg-white"
        icon={CalendarX2}
        title="Bron topilmadi"
        description="Bu bron ushbu brauzerda saqlanmagan yoki havola noto‘g‘ri. Barcha navbatlaringizni “Navbatlarim” bo‘limida ko‘rishingiz mumkin."
        action={
          <>
            <Link href="/appointments" className={buttonVariants()}>
              Navbatlarim
            </Link>
            <Link href="/doctors" className={buttonVariants({ variant: "outline" })}>
              Mutaxassis topish
            </Link>
          </>
        }
      />
    )
  }

  const status = getAppointmentStatus(appointment, now)

  return (
    <div>
      <div className="flex flex-col items-center text-center no-print">
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className="relative flex size-24 items-center justify-center"
        >
          <span className="absolute inset-0 animate-ping rounded-full bg-mint [animation-iteration-count:2]" aria-hidden />
          <span className="relative flex size-24 items-center justify-center rounded-full bg-mint ring-8 ring-white">
            <svg viewBox="0 0 24 24" className="size-11 text-black" fill="none" aria-hidden>
              <motion.path
                d="M5 12.5l4.5 4.5L19 7.5"
                stroke="currentColor"
                strokeWidth={2.4}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: 0.2, duration: 0.45, ease: "easeOut" }}
              />
            </svg>
          </span>
        </motion.div>
        <h1 className="mt-6 text-[24px] leading-tight font-bold sm:text-3xl">Navbatingiz muvaffaqiyatli band qilindi</h1>
        <p className="mt-2 max-w-lg text-muted-foreground">
          Bu demo bron. Muassasa tomonidan haqiqiy tasdiq yuborilmaydi — navbat faqat shu brauzerda saqlanadi.
        </p>
        <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white py-1.5 pr-1.5 pl-5">
          <span className="text-sm text-muted-foreground">Bron raqami:</span>
          <span className="font-mono font-semibold tracking-wider">{appointment.id}</span>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Bron raqamini nusxalash"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(appointment.id)
                toast.success("Bron raqami nusxalandi")
              } catch {
                toast.error("Nusxalab bo‘lmadi")
              }
            }}
          >
            <Copy aria-hidden />
          </Button>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.3 }}
        className="mt-8"
      >
        <AppointmentTicket appointment={appointment} status={status} className="print-area border-0" />
      </motion.div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 no-print">
        <Link href="/appointments" className={cn(buttonVariants({ size: "lg" }), "w-full")}>
          <CalendarCheck aria-hidden /> Navbatlarim
        </Link>
        <Link href="/" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full border-0")}>
          <House aria-hidden /> Bosh sahifaga qaytish
        </Link>
        <Button variant="outline" size="lg" onClick={() => window.print()} className="w-full border-0">
          <Printer aria-hidden /> Chop etish
        </Button>
        <Button variant="outline" size="lg" onClick={() => downloadIcs(appointment)} className="w-full border-0">
          <CalendarPlus aria-hidden /> Taqvimga qo‘shish (.ics)
        </Button>
      </div>
    </div>
  )
}

export function BookingSuccessSkeleton() {
  return (
    <div className="flex flex-col items-center" aria-busy="true">
      <span className="sr-only">Yuklanmoqda…</span>
      <Skeleton className="size-24 rounded-full" />
      <Skeleton className="mt-6 h-8 w-80 max-w-full" />
      <Skeleton className="mt-3 h-4 w-96 max-w-full" />
      <Skeleton className="mt-8 h-[420px] w-full rounded-3xl bg-white" />
    </div>
  )
}
