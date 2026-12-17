import { Info } from "lucide-react"
import { Wordmark } from "@/components/layout/Logo"
import { StatusBadge } from "@/components/shared/Badges"
import { appointmentAddress } from "@/components/booking/BookingSummary"
import { getAppointmentTypeMeta } from "@/data/appointments"
import { getClinicById } from "@/data/clinics"
import { getDoctorById, providerName, getDoctorCategory } from "@/data/doctors"
import { getSpecialtyName } from "@/data/specialties"
import { formatLongDate } from "@/lib/schedule"
import { cn, formatConsultPrice, formatPhone } from "@/lib/utils"
import type { Appointment, AppointmentStatus } from "@/types"

/** Printable appointment card ("talon"). */
export function AppointmentTicket({
  appointment,
  status,
  className,
}: {
  appointment: Appointment
  status?: AppointmentStatus
  className?: string
}) {
  const doctor = getDoctorById(appointment.doctorId)
  const clinic = getClinicById(appointment.clinicId)
  const rows: [string, string][] = [
    ["Mutaxassis", doctor ? `${providerName(doctor)} · ${getSpecialtyName(doctor.specialty)}` : "—"],
    ["Muassasa", clinic?.name ?? "—"],
    ["Qabul turi", getAppointmentTypeMeta(appointment.type, getDoctorCategory(doctor)).label],
    ["Manzil", clinic ? appointmentAddress(appointment.type, clinic) : "—"],
    ["Bemor", `${appointment.patient.firstName} ${appointment.patient.lastName}`],
    ["Telefon raqami", formatPhone(appointment.patient.phone)],
    ["Xizmat narxi", formatConsultPrice(appointment.price)],
  ]
  if (appointment.patient.note) rows.push(["Izoh", appointment.patient.note])

  return (
    <div className={cn("overflow-hidden rounded-3xl border border-border bg-white", className)}>
      <div className="flex items-center justify-between gap-3 bg-navy px-5 py-4 text-white sm:px-6">
        <Wordmark inverted className="h-8 px-2.5 text-lg" />
        <div className="text-right">
          <p className="text-[11px] tracking-wide text-white/60 uppercase">Bron raqami</p>
          <p className="font-mono text-base font-semibold tracking-wider">{appointment.id}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-px border-b border-border bg-border">
        <div className="bg-white px-5 py-4 sm:px-6">
          <p className="text-xs text-muted-foreground">Sana</p>
          <p className="mt-0.5 font-heading text-[15px] font-semibold sm:text-base">{formatLongDate(appointment.date)}</p>
        </div>
        <div className="bg-white px-5 py-4 sm:px-6">
          <p className="text-xs text-muted-foreground">Vaqt</p>
          <p className="mt-0.5 font-heading text-xl font-semibold tabular-nums">{appointment.time}</p>
        </div>
      </div>

      <dl className="divide-y divide-border px-5 sm:px-6">
        {rows.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[120px_1fr] gap-3 py-3 text-sm sm:grid-cols-[150px_1fr]">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium break-words">{value}</dd>
          </div>
        ))}
        {status && (
          <div className="grid grid-cols-[120px_1fr] items-center gap-3 py-3 text-sm sm:grid-cols-[150px_1fr]">
            <dt className="text-muted-foreground">Holati</dt>
            <dd>
              <StatusBadge status={status} />
            </dd>
          </div>
        )}
      </dl>

      <p className="flex items-start gap-2 border-t border-dashed border-border bg-secondary/50 px-5 py-3 text-xs text-muted-foreground sm:px-6">
        <Info className="mt-px size-3.5 shrink-0" aria-hidden />
        Bu demo bron. Muassasa tomonidan haqiqiy tasdiq yuborilmaydi. Qabulga 10 daqiqa oldin kelishingiz tavsiya
        etiladi.
      </p>
    </div>
  )
}
