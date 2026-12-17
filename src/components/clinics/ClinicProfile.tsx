"use client"

import { providerName } from "@/data/doctors"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { CalendarDays, Clock, MapPin, Navigation, Phone } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { DateSelector } from "@/components/booking/DateSelector"
import { TimeSlotSelector } from "@/components/booking/TimeSlotSelector"
import { SafeImage } from "@/components/shared/SafeImage"
import { useNow } from "@/hooks/useToday"
import { getScheduleDays, getSlots, type ScheduleDay } from "@/lib/schedule"
import { getSpecialtyName } from "@/data/specialties"
import { cn, formatConsultPrice, formatPhone } from "@/lib/utils"
import type { Clinic, Doctor } from "@/types"

/** Section D — pick a doctor, then a date and a time, then continue to the booking wizard. */
export function ClinicBookingPanel({ clinic, doctors }: { clinic: Clinic; doctors: Doctor[] }) {
  const router = useRouter()
  const now = useNow()
  const [doctorId, setDoctorId] = useState(doctors[0]?.id ?? null)
  const [day, setDay] = useState<{ doctorId: string; offset: number; iso: string } | null>(null)
  const [time, setTime] = useState<string | null>(null)

  const doctor = doctors.find((d) => d.id === doctorId) ?? null

  // Auto-pick the first day with free slots once the client knows "today"
  let activeDay: { offset: number; iso: string } | null = day && day.doctorId === doctorId ? day : null
  if (!activeDay && doctor && now) {
    const first = getScheduleDays(doctor, now).find(
      (d) => d.available && getSlots(doctor, d.offset, { now }).some((s) => s.available),
    )
    if (first) activeDay = { offset: first.offset, iso: first.iso }
  }

  if (doctors.length === 0) {
    return <p className="text-sm text-muted-foreground">Hozircha bu muassasa uchun online navbat mavjud emas.</p>
  }

  function selectDoctor(id: string) {
    setDoctorId(id)
    setDay(null)
    setTime(null)
  }

  function selectDay(d: ScheduleDay) {
    if (!doctorId) return
    setDay({ doctorId, offset: d.offset, iso: d.iso })
    setTime(null)
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-3 text-[15px] font-medium">Mutaxassisni tanlang</p>
        <div className="no-scrollbar -mx-1 flex gap-2.5 overflow-x-auto px-1 pb-1" role="radiogroup" aria-label="Shifokor">
          {doctors.map((d) => {
            const active = d.id === doctorId
            return (
              <button
                key={d.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => selectDoctor(d.id)}
                className={cn(
                  "flex min-w-[220px] items-center gap-3 rounded-full border p-1.5 pr-5 text-left transition-all",
                  active ? "border-black bg-white ring-1 ring-black" : "border-border bg-white hover:border-neutral-300",
                )}
              >
                <span className="relative size-11 shrink-0 overflow-hidden rounded-full bg-secondary">
                  <SafeImage src={d.photo} alt="" fill sizes="44px" className="object-cover" fallbackName={d.fullName} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{providerName(d)}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {getSpecialtyName(d.specialty)} · {formatConsultPrice(d.price)}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {doctor && (
        <>
          <div>
            <p className="mb-3 text-[15px] font-medium">Sana</p>
            <DateSelector doctor={doctor} value={activeDay?.iso ?? null} onChange={selectDay} />
          </div>
          <div>
            <p className="mb-3 text-[15px] font-medium">Vaqt</p>
            {activeDay ? (
              <TimeSlotSelector
                doctor={doctor}
                offset={activeDay.offset}
                iso={activeDay.iso}
                value={time}
                onChange={setTime}
              />
            ) : (
              <p className="text-sm text-muted-foreground">{now ? "Yaqin kunlarda bo‘sh vaqt yo‘q." : "Yuklanmoqda…"}</p>
            )}
          </div>
          <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              {time && activeDay ? (
                <>
                  Tanlandi: <span className="font-medium text-foreground">{providerName(doctor)}</span>,{" "}
                  <span className="font-medium text-foreground">{time}</span>
                </>
              ) : (
                "Davom etish uchun bo‘sh vaqtni tanlang"
              )}
            </p>
            <Button
              size="lg"
              disabled={!time || !activeDay}
              onClick={() =>
                activeDay &&
                time &&
                router.push(`/booking/${doctor.id}?type=clinic&date=${activeDay.iso}&time=${encodeURIComponent(time)}`)
              }
            >
              <CalendarDays className="size-5" aria-hidden />
              Navbat olish
            </Button>
          </div>
        </>
      )}
      <p className="sr-only">{clinic.name}</p>
    </div>
  )
}

const WEEK = [
  { day: 1, label: "Dushanba" },
  { day: 2, label: "Seshanba" },
  { day: 3, label: "Chorshanba" },
  { day: 4, label: "Payshanba" },
  { day: 5, label: "Juma" },
  { day: 6, label: "Shanba" },
  { day: 0, label: "Yakshanba" },
]

/** Section G — sticky contact panel with weekly hours (today highlighted on the client). */
export function ClinicContactCard({ clinic }: { clinic: Clinic }) {
  const now = useNow()
  const today = now?.getDay()
  const openToday = today !== undefined && clinic.workingDays.includes(today)

  return (
    <div className="rounded-3xl bg-white p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Aloqa</h2>
        {now && (
          <span
            className={cn(
              "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium",
              openToday ? "bg-mint text-green-800" : "bg-secondary text-muted-foreground",
            )}
          >
            <span className={cn("size-1.5 rounded-full", openToday ? "bg-success" : "bg-faint")} />
            {openToday ? "Bugun ishlaydi" : "Bugun dam olish"}
          </span>
        )}
      </div>
      <dl className="mt-4 space-y-3.5 text-sm">
        <div className="flex gap-3">
          <dt className="sr-only">Telefon</dt>
          <Phone className="mt-0.5 size-4 shrink-0 text-faint" aria-hidden />
          <dd>
            <a href={`tel:${clinic.phone}`} className="font-medium hover:underline">
              {formatPhone(clinic.phone)}
            </a>
          </dd>
        </div>
        <div className="flex gap-3">
          <dt className="sr-only">Manzil</dt>
          <MapPin className="mt-0.5 size-4 shrink-0 text-faint" aria-hidden />
          <dd className="text-neutral-600">
            {clinic.city}, {clinic.district}, {clinic.address}
          </dd>
        </div>
        <div className="flex gap-3">
          <dt className="sr-only">Ish vaqti</dt>
          <Clock className="mt-0.5 size-4 shrink-0 text-faint" aria-hidden />
          <dd className="flex-1">
            <ul className="space-y-1">
              {WEEK.map((w) => {
                const open = clinic.workingDays.includes(w.day)
                const isToday = w.day === today
                return (
                  <li
                    key={w.day}
                    className={cn(
                      "flex justify-between gap-2 rounded-lg px-2 py-1",
                      isToday && "bg-secondary font-medium text-foreground",
                    )}
                  >
                    <span>{w.label}</span>
                    <span className={cn(!open && "text-faint")}>{open ? clinic.workingHours : "Dam olish"}</span>
                  </li>
                )
              })}
            </ul>
          </dd>
        </div>
      </dl>
      <div className="mt-5 grid gap-2">
        <Link href="#navbat" className={cn(buttonVariants({ size: "lg" }), "w-full")}>
          <CalendarDays className="size-5" aria-hidden /> Navbat olish
        </Link>
        <a href={`tel:${clinic.phone}`} className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
          <Phone aria-hidden /> Qo‘ng‘iroq qilish
        </a>
      </div>
      {clinic.ownership === "state" && (
        <p className="mt-4 rounded-2xl bg-sage p-3.5 text-xs leading-relaxed text-state">
          Davlat muassasasi. Ba’zi xizmatlar biriktirilgan aholi uchun bepul bo‘lishi mumkin. Ma’lumotlar namunaviy.
        </p>
      )}
    </div>
  )
}

export function DirectionsLink({ clinic, className }: { clinic: Clinic; className?: string }) {
  const query = encodeURIComponent(`${clinic.name}, ${clinic.address}, ${clinic.city}`)
  return (
    <a
      href={`https://www.google.com/maps/search/?api=1&query=${query}`}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(buttonVariants({ variant: "outline" }), className)}
    >
      <Navigation aria-hidden /> Yo‘nalish olish
    </a>
  )
}
