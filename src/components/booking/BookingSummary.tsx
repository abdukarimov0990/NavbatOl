import { providerName, getDoctorCategory } from "@/data/doctors"
import { Building2, CalendarDays, Clock, MapPin, Phone, Stethoscope, UserRound, Wallet, Video, House } from "lucide-react"
import { getAppointmentTypeMeta } from "@/data/appointments"
import { getSpecialtyName } from "@/data/specialties"
import { formatLongDate } from "@/lib/schedule"
import { cn, formatConsultPrice, formatPhone } from "@/lib/utils"
import type { AppointmentType, Clinic, Doctor } from "@/types"

export function appointmentAddress(type: AppointmentType, clinic: Clinic) {
  if (type === "online") return "Online — video havola SMS orqali yuboriladi (demo)"
  if (type === "home") return "Uyingiz manzili — operator qo‘ng‘iroq qilib aniqlashtiradi (demo)"
  return `${clinic.city}, ${clinic.district}, ${clinic.address}`
}

export const appointmentTypeIcon: Record<AppointmentType, typeof Building2> = {
  clinic: Building2,
  online: Video,
  home: House,
}

interface BookingSummaryProps {
  doctor: Doctor
  clinic: Clinic
  type: AppointmentType
  /** ISO date */
  date: string
  time: string
  patient?: { firstName: string; lastName: string; phone: string }
  /** When provided, editable rows get an "O‘zgartirish" button: step 0 = schedule, 1 = patient details */
  onEdit?: (step: number) => void
  className?: string
}

/** Read-only summary of a booking (used in the wizard's final step). */
export function BookingSummary({ doctor, clinic, type, date, time, patient, onEdit, className }: BookingSummaryProps) {
  const TypeIcon = appointmentTypeIcon[type]
  const rows: { label: string; value: string; Icon: typeof Building2; step?: number }[] = [
    { label: "Mutaxassis", value: `${providerName(doctor)} · ${getSpecialtyName(doctor.specialty)}`, Icon: Stethoscope },
    { label: "Muassasa", value: clinic.name, Icon: Building2 },
    { label: "Qabul turi", value: getAppointmentTypeMeta(type, getDoctorCategory(doctor)).label, Icon: TypeIcon, step: 0 },
    { label: "Sana", value: formatLongDate(date), Icon: CalendarDays, step: 0 },
    { label: "Vaqt", value: time, Icon: Clock, step: 0 },
    { label: "Manzil", value: appointmentAddress(type, clinic), Icon: MapPin },
    { label: "Xizmat narxi", value: formatConsultPrice(doctor.price), Icon: Wallet },
  ]
  if (patient) {
    rows.push(
      { label: "Bemor", value: `${patient.firstName} ${patient.lastName}`, Icon: UserRound, step: 1 },
      { label: "Telefon raqami", value: formatPhone(patient.phone), Icon: Phone, step: 1 },
    )
  }

  return (
    <dl className={cn("divide-y divide-border overflow-hidden rounded-3xl bg-white", className)}>
      {rows.map(({ label, value, Icon, step }) => (
        <div key={label} className="flex items-center gap-3.5 px-4 py-3.5 sm:px-5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-secondary text-black">
            <Icon className="size-[18px]" strokeWidth={1.75} aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 text-[15px] font-medium break-words text-foreground">{value}</dd>
          </div>
          {onEdit && step !== undefined && (
            <button
              type="button"
              onClick={() => onEdit(step)}
              className="shrink-0 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-black hover:bg-brand-100"
            >
              O‘zgartirish
            </button>
          )}
        </div>
      ))}
    </dl>
  )
}
