import type { Metadata } from "next"
import Link from "next/link"
import { SpecialtyIcon } from "@/components/shared/SpecialtyIcon"
import { notFound } from "next/navigation"
import { Check, ChevronRight, Clock, Map as MapIcon, Phone } from "lucide-react"
import { InstitutionBadge, StateBadge } from "@/components/shared/Badges"
import { FavoriteButton } from "@/components/shared/FavoriteButton"
import { RatingPill } from "@/components/shared/Rating"
import { SafeImage } from "@/components/shared/SafeImage"
import { AppTopBar } from "@/components/layout/AppTopBar"
import { DoctorCard } from "@/components/doctors/DoctorCard"
import { ShareButton } from "@/components/doctors/ShareButton"
import { DetailCard, FixedBookingBar, RatingBreakdown, ReviewList } from "@/components/doctors/DetailUI"
import { ClinicMap } from "@/components/clinics/ClinicMap"
import { ClinicBookingPanel, ClinicContactCard, DirectionsLink } from "@/components/clinics/ClinicProfile"
import { clinics, getClinicBySlug, getInstitutionTypeLabel, isBeautyInstitution, getInstitutionCategory } from "@/data/clinics"
import { getDoctorsByClinic } from "@/data/doctors"
import { getClinicReviews, getRatingBreakdown } from "@/data/reviews"
import { getSpecialtyName } from "@/data/specialties"
import { formatPhone } from "@/lib/utils"

export function generateStaticParams() {
  return clinics.map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({ params }: PageProps<"/clinics/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const clinic = getClinicBySlug(slug)
  if (!clinic) return { title: "Muassasa topilmadi" }
  return {
    title: `${clinic.name} — ${clinic.city}, ${clinic.district}`,
    description: `${getInstitutionTypeLabel(clinic.type)}. ${clinic.description}`.slice(0, 160),
    openGraph: { images: [clinic.image] },
  }
}

export default async function ClinicPage({ params }: PageProps<"/clinics/[slug]">) {
  const { slug } = await params
  const clinic = getClinicBySlug(slug)
  if (!clinic) notFound()

  const doctors = getDoctorsByClinic(clinic.id)
  const reviews = getClinicReviews(clinic.id, 4, getInstitutionCategory(clinic.type))
  const breakdown = getRatingBreakdown(clinic.rating)
  const gallery = clinic.gallery.length ? clinic.gallery : [clinic.image]
  const isState = clinic.ownership === "state"
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${clinic.name}, ${clinic.address}, ${clinic.city}`,
  )}`

  return (
    <>
      <AppTopBar
        title="Batafsil"
        fallbackHref="/clinics"
        right={<ShareButton title={`${clinic.name} — Online Navbat`} variant="bar" />}
      />

      <div className="pb-32 lg:mx-auto lg:max-w-7xl lg:px-8 lg:pt-8 lg:pb-16">
        <nav aria-label="Sahifa yo‘li" className="mb-6 hidden text-sm text-muted-foreground lg:block">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-foreground">
                Bosh sahifa
              </Link>
            </li>
            <ChevronRight className="size-3.5 text-faint" aria-hidden />
            <li>
              <Link href={isState ? "/clinics?ownership=state" : "/clinics"} className="hover:text-foreground">
                {isState ? "Davlat muassasalari" : "Klinikalar"}
              </Link>
            </li>
            <ChevronRight className="size-3.5 text-faint" aria-hidden />
            <li aria-current="page" className="truncate font-medium text-foreground">
              {clinic.name}
            </li>
          </ol>
        </nav>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-8">
          <div className="min-w-0 space-y-4 lg:space-y-6">
            {/* Header card */}
            <section className="rounded-b-3xl bg-white px-5 pt-3 pb-6 sm:px-6 lg:rounded-3xl lg:p-6">
              <div className="grid gap-3 md:grid-cols-[2fr_1fr] md:grid-rows-2">
                <div className="relative aspect-[4/3.3] overflow-hidden rounded-3xl bg-secondary md:row-span-2 md:aspect-auto md:h-[360px]">
                  <SafeImage
                    src={gallery[0]}
                    alt={clinic.name}
                    fill
                    priority
                    sizes="(min-width: 768px) 60vw, 100vw"
                    className="object-cover"
                  />
                  <FavoriteButton
                    kind="clinic"
                    id={clinic.id}
                    name={clinic.name}
                    variant="overlay"
                    className="absolute top-4 right-4"
                  />
                </div>
                {[1, 2].map((i) => (
                  <div key={i} className="relative hidden overflow-hidden rounded-3xl bg-secondary md:block">
                    <SafeImage
                      src={gallery[i] ?? gallery[0]}
                      alt={`${clinic.name} — surat ${i + 1}`}
                      fill
                      sizes="30vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <InstitutionBadge type={clinic.type} ownership={clinic.ownership} />
                {isState && <StateBadge />}
              </div>
              <div className="mt-3 flex items-start justify-between gap-3">
                <h1 className="text-[28px] leading-tight font-bold">{clinic.name}</h1>
                <ShareButton title={`${clinic.name} — Online Navbat`} className="hidden lg:inline-flex" />
              </div>
              <p className="mt-1 text-[17px] text-muted-foreground">
                {clinic.city}, {clinic.district}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <RatingPill value={clinic.rating} size="md" />
                <span className="text-[17px] text-muted-foreground">({clinic.reviewCount})</span>
                <span className="text-[15px] text-muted-foreground">{clinic.doctorCount} nafar {isBeautyInstitution(clinic) ? "usta" : "shifokor"}</span>
              </div>
              <p className="mt-4 text-[16px] leading-relaxed text-muted-foreground">{clinic.description}</p>

              <ul className="mt-5 space-y-2.5 text-[15px]">
                <li className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-neutral-600">
                    <Clock className="size-[18px]" strokeWidth={1.75} aria-hidden />
                  </span>
                  <span className="text-muted-foreground">Ish vaqti:</span>
                  <span className="font-medium">{clinic.workingHours}</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-neutral-600">
                    <Phone className="size-[18px]" strokeWidth={1.75} aria-hidden />
                  </span>
                  <span className="text-muted-foreground">Telefon:</span>
                  <a href={`tel:${clinic.phone}`} className="font-medium hover:underline">
                    {formatPhone(clinic.phone)}
                  </a>
                </li>
              </ul>

              <h2 className="mt-6 text-xl font-semibold">Manzil</h2>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex h-14 w-full items-center justify-center gap-2.5 rounded-full border border-input px-5 text-[17px] font-medium text-neutral-700 transition-colors hover:bg-secondary"
              >
                <MapIcon className="size-5 shrink-0" strokeWidth={1.75} aria-hidden />
                <span className="truncate">{clinic.address}</span>
              </a>
              {clinic.landmark && (
                <p className="mt-2 text-center text-sm text-muted-foreground">Mo‘ljal: {clinic.landmark}</p>
              )}
            </section>

            <DetailCard id="haqida" title="Xizmatlar" count={clinic.services.length}>
              <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                {clinic.services.map((s) => (
                  <li key={s} className="flex items-start gap-2.5 text-[15px] text-neutral-700">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-mint text-green-800">
                      <Check className="size-3" strokeWidth={3} aria-hidden />
                    </span>
                    {s}
                  </li>
                ))}
              </ul>
              <h3 className="mt-6 mb-3 text-[15px] font-semibold">Qulayliklar</h3>
              <ul className="flex flex-wrap gap-2">
                {clinic.facilities.map((f) => (
                  <li key={f} className="rounded-full bg-secondary px-3.5 py-1.5 text-sm text-neutral-700">
                    {f}
                  </li>
                ))}
              </ul>
              <h3 className="mt-5 mb-3 text-[15px] font-semibold">Mutaxassisliklar</h3>
              <ul className="flex flex-wrap gap-2">
                {clinic.specialties.map((s) => (
                  <li key={s}>
                    <Link
                      href={`/doctors?specialty=${s}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-3.5 text-sm text-neutral-700 hover:border-black"
                    >
                      <SpecialtyIcon id={s} className="size-4" />
                      {getSpecialtyName(s)}
                    </Link>
                  </li>
                ))}
              </ul>
            </DetailCard>

            <DetailCard id="navbat" title="Bo‘sh navbatlar">
              <ClinicBookingPanel clinic={clinic} doctors={doctors} />
            </DetailCard>

            <DetailCard id="shifokorlar" title="Mutaxassislar" count={doctors.length}>
              {doctors.length > 0 ? (
                <ul className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-1 sm:-mx-6 sm:px-6">
                  {doctors.map((d) => (
                    <li key={d.id} className="w-[240px] shrink-0 snap-start">
                      <DoctorCard doctor={d} layout="compact" className="h-full border border-border" />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">Online navbat uchun shifokorlar hali qo‘shilmagan.</p>
              )}
            </DetailCard>

            <DetailCard id="manzil" title="Xaritada" action={<DirectionsLink clinic={clinic} className="hidden sm:inline-flex" />}>
              <p className="text-[15px] font-medium">
                {clinic.city}, {clinic.district}, {clinic.address}
              </p>
              <ClinicMap clinics={[clinic]} single className="mt-4 h-60 sm:h-72" />
              <DirectionsLink clinic={clinic} className="mt-4 w-full sm:hidden" />
            </DetailCard>

            <DetailCard id="izohlar" title="Izohlar" count={clinic.reviewCount}>
              <RatingBreakdown rating={clinic.rating} count={clinic.reviewCount} breakdown={breakdown} />
              <ReviewList reviews={reviews} />
              <p className="mt-5 text-xs text-muted-foreground">Izohlar namunaviy (demo) ma’lumotlar.</p>
            </DetailCard>

            <div className="lg:hidden">
              <ClinicContactCard clinic={clinic} />
            </div>
          </div>

          <aside aria-label="Aloqa" className="hidden lg:sticky lg:top-24 lg:block">
            <ClinicContactCard clinic={clinic} />
          </aside>
        </div>
      </div>

      <FixedBookingBar href="#navbat" />
    </>
  )
}
