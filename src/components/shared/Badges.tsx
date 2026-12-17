import { Flower2, Scissors, Sparkles, Building2, CircleCheck, CircleX, Clock3, FlaskConical, Hospital, Landmark, ScanLine } from "lucide-react"
import { getInstitutionTypeLabel } from "@/data/clinics"
import { appointmentStatusMeta } from "@/data/appointments"
import { cn } from "@/lib/utils"
import type { AppointmentStatus, InstitutionType } from "@/types"

const typeIcon: Record<InstitutionType, typeof Building2> = {
  "private-clinic": Building2,
  "state-polyclinic": Landmark,
  "state-hospital": Hospital,
  "family-clinic": Landmark,
  laboratory: FlaskConical,
  "diagnostic-center": ScanLine,
  barbershop: Scissors,
  "beauty-salon": Sparkles,
  "spa-center": Flower2,
}

/** Institution type pill. State institutions use a distinct teal tone. */
export function InstitutionBadge({
  type,
  ownership,
  className,
}: {
  type: InstitutionType
  ownership: "private" | "state"
  className?: string
}) {
  const Icon = typeIcon[type]
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap",
        ownership === "state" ? "bg-sage text-state" : "bg-secondary text-foreground",
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {getInstitutionTypeLabel(type)}
    </span>
  )
}

/** Marks a public institution. Deliberately says "Davlat muassasasi", not "verified". */
export function StateBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full bg-state px-2.5 text-xs font-medium text-white",
        className,
      )}
    >
      <Landmark className="size-3.5" aria-hidden />
      Davlat muassasasi
    </span>
  )
}

const statusStyles: Record<AppointmentStatus, { cls: string; Icon: typeof Clock3 }> = {
  upcoming: { cls: "bg-secondary text-foreground ring-transparent", Icon: Clock3 },
  completed: { cls: "bg-mint text-green-800 ring-transparent", Icon: CircleCheck },
  cancelled: { cls: "bg-red-50 text-error ring-transparent", Icon: CircleX },
}

export function StatusBadge({ status, className }: { status: AppointmentStatus; className?: string }) {
  const { cls, Icon } = statusStyles[status]
  return (
    <span
      className={cn("inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium ring-1", cls, className)}
    >
      <Icon className="size-3.5" aria-hidden />
      {appointmentStatusMeta[status].label}
    </span>
  )
}

export function DemoBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center rounded-md bg-warning-soft px-1.5 text-[11px] font-semibold tracking-wide text-amber-700 uppercase ring-1 ring-warning/25",
        className,
      )}
    >
      Demo
    </span>
  )
}
