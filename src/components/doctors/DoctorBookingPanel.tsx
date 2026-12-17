"use client"

import { getDoctorCategory } from "@/data/doctors"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Building2, CalendarDays, House, Info, Video } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DateSelector } from "@/components/booking/DateSelector"
import { TimeSlotSelector } from "@/components/booking/TimeSlotSelector"
import { getAppointmentTypeMeta } from "@/data/appointments"
import { useNow } from "@/hooks/useToday"
import { formatRelativeDay, getScheduleDays, getSlots, type ScheduleDay } from "@/lib/schedule"
import { cn, formatConsultPrice } from "@/lib/utils"
import type { AppointmentType, Doctor } from "@/types"

const typeIcons: Record<AppointmentType, typeof Building2> = {
  clinic: Building2,
  online: Video,
  home: House,
}

export function DoctorBookingPanel({ doctor }: { doctor: Doctor }) {
  const router = useRouter()
  const now = useNow()
  const [type, setType] = useState<AppointmentType>(doctor.appointmentTypes[0])
  const [pickedDay, setPickedDay] = useState<ScheduleDay | null>(null)
  const [time, setTime] = useState<string | null>(null)

  // Until the user picks a day, preselect the first day that still has free slots.
  const firstAvailable = now
    ? (getScheduleDays(doctor, now).find(
        (d) => d.available && getSlots(doctor, d.offset, { now }).some((s) => s.available),
      ) ?? null)
    : null
  const day = pickedDay ?? firstAvailable

  function goToBooking() {
    const params = new URLSearchParams({ type })
    if (day) params.set("date", day.iso)
    if (day && time) params.set("time", time)
    router.push(`/booking/${doctor.id}?${params.toString()}`)
  }

  const summary = day && time && now ? `${formatRelativeDay(day.date, now)}, ${time}` : null

  return (
    <>
      <div id="booking-panel" className="scroll-mt-24 rounded-3xl bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-border px-6 py-5">
          <div>
            <p className="text-xs text-muted-foreground">Xizmat narxi</p>
            <p className="text-xl font-bold">{formatConsultPrice(doctor.price)}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-medium text-green-800">
            <span className="size-1.5 rounded-full bg-success" aria-hidden />
            Online navbat
          </span>
        </div>

        <div className="space-y-6 p-6">
          <section aria-labelledby="fmt-title">
            <h3 id="fmt-title" className="mb-2.5 text-sm font-semibold">
              Qabul formati
            </h3>
            <div role="radiogroup" aria-labelledby="fmt-title" className="grid gap-2">
              {doctor.appointmentTypes.map((t) => {
                const Icon = typeIcons[t]
                const selected = type === t
                return (
                  <button
                    key={t}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setType(t)}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
                      selected ? "border-black bg-white ring-1 ring-black" : "border-border hover:border-neutral-300",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-10 shrink-0 items-center justify-center rounded-full",
                        selected ? "bg-black text-white" : "bg-secondary text-neutral-600",
                      )}
                    >
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">{getAppointmentTypeMeta(t, getDoctorCategory(doctor)).label}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {getAppointmentTypeMeta(t, getDoctorCategory(doctor)).description}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          <section aria-labelledby="date-title">
            <h3 id="date-title" className="mb-2.5 text-sm font-semibold">
              Sanani tanlang
            </h3>
            <DateSelector
              doctor={doctor}
              value={day?.iso ?? null}
              days={14}
              onChange={(d) => {
                setPickedDay(d)
                setTime(null)
              }}
            />
          </section>

          <section aria-labelledby="time-title">
            <h3 id="time-title" className="mb-2.5 text-sm font-semibold">
              Vaqtni tanlang
            </h3>
            {day ? (
              <TimeSlotSelector
                doctor={doctor}
                offset={day.offset}
                iso={day.iso}
                value={time}
                onChange={setTime}
                dense
              />
            ) : (
              <p className="text-sm text-muted-foreground">{now ? "Yaqin 14 kunda bo‘sh vaqt yo‘q." : "Yuklanmoqda…"}</p>
            )}
          </section>

          <div className="space-y-3">
            <Button size="lg" className="w-full" onClick={goToBooking}>
              <CalendarDays className="size-5" aria-hidden />
              Navbat olish
            </Button>
            <p className="flex items-start gap-2 text-xs text-muted-foreground">
              <Info className="mt-px size-3.5 shrink-0" aria-hidden />
              {summary
                ? `Tanlangan vaqt: ${summary}. Keyingi qadamda ma’lumotlaringizni kiritasiz.`
                : "Demo rejim: navbat faqat brauzeringizda saqlanadi va muassasaga yuborilmaydi."}
            </p>
          </div>
        </div>
      </div>

    </>
  )
}
