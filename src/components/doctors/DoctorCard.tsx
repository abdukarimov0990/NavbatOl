import { providerName } from "@/data/doctors"
import Link from "next/link"
import { MapPin, Video } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { FavoriteButton } from "@/components/shared/FavoriteButton"
import { NextAvailable } from "@/components/shared/NextAvailable"
import { RatingPill } from "@/components/shared/Rating"
import { SafeImage } from "@/components/shared/SafeImage"
import { getClinicById } from "@/data/clinics"
import { getSpecialtyName } from "@/data/specialties"
import { cn, formatConsultPrice } from "@/lib/utils"
import type { Doctor } from "@/types"

interface DoctorCardProps {
  doctor: Doctor
  /**
   * compact — the mobile-app "Top mutaxassislar" tile (avatar, rating, name, specialty, place)
   * grid / list — the same header plus price, nearest slot and a booking button
   */
  layout?: "grid" | "list" | "compact"
  className?: string
}

export function DoctorCard({ doctor, layout = "grid", className }: DoctorCardProps) {
  const clinic = getClinicById(doctor.clinicId)
  const href = `/doctors/${doctor.slug}`
  const isList = layout === "list"
  const compact = layout === "compact"

  return (
    <article
      className={cn(
        "group relative flex flex-col rounded-3xl bg-white p-4 transition-shadow duration-200 hover:shadow-card-hover",
        isList && "md:flex-row md:items-center md:gap-6 md:p-5",
        className,
      )}
    >
      <div className={cn("flex min-w-0 flex-1 flex-col", isList && "md:flex-row md:items-center md:gap-5")}>
        <div className="flex items-start justify-between">
          <div className="relative pb-2.5">
            <div className={cn("relative size-20 overflow-hidden rounded-full bg-secondary", isList && "md:size-24")}>
              <SafeImage
                src={doctor.photo}
                alt={providerName(doctor)}
                fill
                sizes="96px"
                className="object-cover"
                fallbackName={doctor.fullName}
              />
            </div>
            <RatingPill value={doctor.rating} className="absolute bottom-0 left-1/2 -translate-x-1/2 ring-2 ring-white" />
          </div>
          <FavoriteButton kind="doctor" id={doctor.id} name={providerName(doctor)} className={cn(isList && "md:hidden")} />
        </div>

        <div className={cn("mt-2 min-w-0", isList && "md:mt-0 md:flex-1")}>
          <h3 className="truncate text-[17px] font-semibold">
            <Link
              href={href}
              className="outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:after:ring-3 focus-visible:after:ring-ring/25"
            >
              {providerName(doctor)}
            </Link>
          </h3>
          <p className="truncate text-[15px] text-muted-foreground">
            {getSpecialtyName(doctor.specialty)}
            {!compact && <> · {doctor.experience} yil tajriba</>}
          </p>
          <p className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
            <span className="truncate">{clinic ? clinic.name : `${doctor.city}, ${doctor.district}`}</span>
          </p>
          {!compact && (
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <span className="truncate pl-[22px]">
                {doctor.city}, {doctor.district}
              </span>
              {doctor.appointmentTypes.includes("online") && (
                <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-md bg-secondary px-1.5 py-0.5 text-xs text-foreground">
                  <Video className="size-3.5" aria-hidden /> Online
                </span>
              )}
            </p>
          )}
        </div>
      </div>

      {!compact && (
        <div
          className={cn(
            "mt-4 border-t border-border pt-4",
            isList && "md:mt-0 md:w-60 md:shrink-0 md:border-t-0 md:border-l md:pt-0 md:pl-6",
          )}
        >
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground">Narxi</p>
              <p className="text-[15px] font-semibold">{formatConsultPrice(doctor.price)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Eng yaqin vaqt</p>
              <NextAvailable doctors={[doctor]} compact />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <Link href={`/booking/${doctor.id}`} className={cn(buttonVariants(), "relative z-10 flex-1")}>
              Navbat olish
            </Link>
            {isList && (
              <FavoriteButton kind="doctor" id={doctor.id} name={providerName(doctor)} className="hidden size-11 md:inline-flex" />
            )}
          </div>
        </div>
      )}
    </article>
  )
}
