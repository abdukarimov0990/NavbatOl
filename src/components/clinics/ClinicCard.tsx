import { isBeautyInstitution } from "@/data/clinics"
import Link from "next/link"
import { Clock, MapPin, Stethoscope, UsersRound } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { InstitutionBadge } from "@/components/shared/Badges"
import { FavoriteButton } from "@/components/shared/FavoriteButton"
import { NextAvailable } from "@/components/shared/NextAvailable"
import { Rating } from "@/components/shared/Rating"
import { SafeImage } from "@/components/shared/SafeImage"
import { getDoctorsByClinic } from "@/data/doctors"
import { getSpecialtyName } from "@/data/specialties"
import { cn } from "@/lib/utils"
import type { Clinic } from "@/types"

export function ClinicCard({ clinic, className }: { clinic: Clinic; className?: string }) {
  const href = `/clinics/${clinic.slug}`
  const doctors = getDoctorsByClinic(clinic.id)
  const visibleSpecialties = clinic.specialties.slice(0, 3)
  const extra = clinic.specialties.length - visibleSpecialties.length

  return (
    <article
      className={cn(
        "group relative flex flex-col rounded-3xl bg-white p-3 transition-shadow duration-200 hover:shadow-card-hover",
        className,
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-secondary">
        <SafeImage
          src={clinic.image}
          alt={clinic.name}
          fill
          sizes="(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <InstitutionBadge type={clinic.type} ownership={clinic.ownership} className="bg-white text-foreground" />
          <FavoriteButton kind="clinic" id={clinic.id} name={clinic.name} variant="overlay" />
        </div>
      </div>

      <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[17px] leading-snug font-semibold">
            <Link
              href={href}
              className="outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:after:ring-3 focus-visible:after:ring-ring/25"
            >
              {clinic.name}
            </Link>
          </h3>
          <Rating value={clinic.rating} showCount={false} className="shrink-0" />
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">{clinic.reviewCount} ta sharh</p>

        <dl className="mt-3 space-y-1.5 text-sm text-muted-foreground">
          <div className="flex items-start gap-2">
            <dt className="sr-only">Manzil</dt>
            <MapPin className="mt-0.5 size-4 shrink-0 text-faint" aria-hidden />
            <dd className="line-clamp-1">
              {clinic.city}, {clinic.district} · {clinic.address}
            </dd>
          </div>
          <div className="flex items-center gap-2">
            <dt className="sr-only">Ish vaqti</dt>
            <Clock className="size-4 shrink-0 text-faint" aria-hidden />
            <dd>{clinic.workingHours}</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt className="sr-only">Shifokorlar soni</dt>
            {isBeautyInstitution(clinic) ? (
              <UsersRound className="size-4 shrink-0 text-faint" aria-hidden />
            ) : (
              <Stethoscope className="size-4 shrink-0 text-faint" aria-hidden />
            )}
            <dd>{clinic.doctorCount} nafar {isBeautyInstitution(clinic) ? "usta" : "shifokor"}</dd>
          </div>
        </dl>

        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Mutaxassisliklar">
          {visibleSpecialties.map((s) => (
            <li key={s} className="inline-flex h-7 items-center rounded-full border border-border px-2.5 text-xs text-muted-foreground">
              {getSpecialtyName(s)}
            </li>
          ))}
          {extra > 0 && (
            <li className="inline-flex h-7 items-center rounded-full border border-border px-2.5 text-xs text-muted-foreground">
              +{extra}
            </li>
          )}
        </ul>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between border-t border-border pt-4 text-sm">
            <span className="text-muted-foreground">Eng yaqin navbat</span>
            <NextAvailable doctors={doctors} compact />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Link href={href} className={cn(buttonVariants({ variant: "outline" }), "relative z-10")}>
              Batafsil
            </Link>
            <Link href={`${href}#navbat`} className={cn(buttonVariants(), "relative z-10")}>
              Navbat olish
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
