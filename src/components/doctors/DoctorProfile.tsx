import Link from "next/link"
import { Banknote, Briefcase, Building2, ChevronRight, Clock, GraduationCap, House, Languages, Map as MapIcon, Video } from "lucide-react"
import { FavoriteButton } from "@/components/shared/FavoriteButton"
import { RatingPill } from "@/components/shared/Rating"
import { SafeImage } from "@/components/shared/SafeImage"
import { AppTopBar } from "@/components/layout/AppTopBar"
import { DoctorBookingPanel } from "./DoctorBookingPanel"
import { DoctorCard } from "./DoctorCard"
import { ShareButton } from "./ShareButton"
import { DetailCard, FixedBookingBar, RatingBreakdown, ReviewList } from "./DetailUI"
import { getAppointmentTypeMeta } from "@/data/appointments"
import { getClinicById } from "@/data/clinics"
import { doctors, providerName, getDoctorCategory } from "@/data/doctors"
import { getDoctorReviews, getRatingBreakdown } from "@/data/reviews"
import { getSpecialtyName } from "@/data/specialties"
import { formatConsultPrice } from "@/lib/utils"
import type { AppointmentType, Doctor } from "@/types"

const typeIcons: Record<AppointmentType, typeof Building2> = { clinic: Building2, online: Video, home: House }

export function DoctorProfile({ doctor }: { doctor: Doctor }) {
  const clinic = getClinicById(doctor.clinicId)
  const specialtyName = getSpecialtyName(doctor.specialty)
  const reviews = getDoctorReviews(doctor.id, 4, getDoctorCategory(doctor))
  const breakdown = getRatingBreakdown(doctor.rating)
  const similar = [
    ...doctors.filter((d) => d.id !== doctor.id && d.specialty === doctor.specialty),
    ...doctors.filter((d) => d.id !== doctor.id && d.specialty !== doctor.specialty && d.clinicId === doctor.clinicId),
  ].slice(0, 6)
  const shareTitle = `${providerName(doctor)} — Online Navbat`

  return (
    <>
      <AppTopBar
        title="Batafsil"
        fallbackHref="/doctors"
        right={<ShareButton title={shareTitle} variant="bar" />}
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
              <Link href="/doctors" className="hover:text-foreground">
                Shifokorlar
              </Link>
            </li>
            <ChevronRight className="size-3.5 text-faint" aria-hidden />
            <li aria-current="page" className="truncate font-medium text-foreground">
              {providerName(doctor)}
            </li>
          </ol>
        </nav>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-8">
          <div className="min-w-0 space-y-4 lg:space-y-6">
            {/* Main card */}
            <section className="rounded-b-3xl bg-white px-5 pt-3 pb-6 sm:px-6 lg:rounded-3xl lg:p-6">
              <div className="md:grid md:grid-cols-[300px_minmax(0,1fr)] md:gap-8">
                <div className="relative aspect-[4/3.3] overflow-hidden rounded-3xl bg-secondary md:aspect-[4/4.6]">
                  <SafeImage
                    src={doctor.photo}
                    alt={providerName(doctor)}
                    fill
                    priority
                    sizes="(min-width: 768px) 300px, 100vw"
                    className="object-cover"
                    fallbackName={doctor.fullName}
                  />
                  <FavoriteButton
                    kind="doctor"
                    id={doctor.id}
                    name={providerName(doctor)}
                    variant="overlay"
                    className="absolute top-4 right-4"
                  />
                </div>

                <div className="min-w-0">
                  <div className="mt-5 flex items-start justify-between gap-3 md:mt-1">
                    <h1 className="text-[28px] leading-tight font-bold">{providerName(doctor)}</h1>
                    <ShareButton title={shareTitle} className="hidden lg:inline-flex" />
                  </div>
                  <p className="mt-1 text-[17px] text-muted-foreground">{specialtyName}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <RatingPill value={doctor.rating} size="md" />
                    <span className="text-[17px] text-muted-foreground">({doctor.reviewCount})</span>
                    <span className="text-[15px] text-muted-foreground">{doctor.experience} yil tajriba</span>
                  </div>

                  <p className="mt-4 text-[16px] leading-relaxed text-muted-foreground">{doctor.description}</p>

                  <ul className="mt-5 space-y-2.5 text-[15px]">
                    <InfoRow icon={Banknote} label="Narxi">
                      {formatConsultPrice(doctor.price)}
                    </InfoRow>
                    <InfoRow icon={Briefcase} label="Toifa">
                      {doctor.title}
                    </InfoRow>
                    <InfoRow icon={Languages} label="Tillar">
                      {doctor.languages.join(", ")}
                    </InfoRow>
                  </ul>

                  <ul className="mt-4 flex flex-wrap gap-2" aria-label="Qabul formatlari">
                    {doctor.appointmentTypes.map((t) => {
                      const Icon = typeIcons[t]
                      return (
                        <li
                          key={t}
                          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-3.5 text-sm text-neutral-700"
                        >
                          <Icon className="size-4" strokeWidth={1.75} aria-hidden /> {getAppointmentTypeMeta(t, getDoctorCategory(doctor)).short}
                        </li>
                      )
                    })}
                  </ul>

                  {clinic && (
                    <>
                      <h2 className="mt-6 text-xl font-semibold">Manzil</h2>
                      <Link
                        href={`/clinics/${clinic.slug}`}
                        className="mt-3 flex h-14 w-full items-center justify-center gap-2.5 rounded-full border border-input px-5 text-[17px] font-medium text-neutral-700 transition-colors hover:bg-secondary"
                      >
                        <MapIcon className="size-5 shrink-0" strokeWidth={1.75} aria-hidden />
                        <span className="truncate">{clinic.name}</span>
                      </Link>
                      <p className="mt-2 text-center text-sm text-muted-foreground">
                        {clinic.city}, {clinic.district} · {clinic.address}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </section>

            <div className="space-y-4 px-0 lg:space-y-6">
              <DetailCard id="xizmatlar" title="Xizmatlar" count={doctor.services.length}>
                <ul className="divide-y divide-border">
                  {doctor.services.map((s) => (
                    <li key={s.name} className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
                      <span className="text-[15px] text-neutral-700">{s.name}</span>
                      <span className="shrink-0 text-[15px] font-semibold tabular-nums">{formatConsultPrice(s.price)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs text-muted-foreground">Narxlar namunaviy (demo).</p>
              </DetailCard>

              <DetailCard id="talim" title="Ta’lim va tajriba">
                <div className="grid gap-6 md:grid-cols-2">
                  <TimelineBlock
                    icon={GraduationCap}
                    title="Ta’lim"
                    items={doctor.education.map((e) => ({ title: e }))}
                  />
                  <TimelineBlock
                    icon={Briefcase}
                    title="Ish tajribasi"
                    items={doctor.workHistory.map((w) => ({ title: w.place, meta: w.period }))}
                  />
                </div>
                <h3 className="mt-6 mb-3 text-[15px] font-semibold">Yo‘nalishlar</h3>
                <ul className="flex flex-wrap gap-2">
                  {doctor.specializations.map((s) => (
                    <li key={s} className="rounded-full bg-secondary px-3.5 py-1.5 text-sm text-neutral-700">
                      {s}
                    </li>
                  ))}
                </ul>
              </DetailCard>

              {clinic && (
                <DetailCard id="suratlar" title="Ish joyi suratlari" count={clinic.gallery.length}>
                  <ul className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
                    {clinic.gallery.map((src, i) => (
                      <li key={src} className="relative size-36 shrink-0 overflow-hidden rounded-2xl bg-secondary">
                        <SafeImage src={src} alt={`${clinic.name} — surat ${i + 1}`} fill sizes="144px" className="object-cover" />
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="size-4" strokeWidth={1.75} aria-hidden />
                    Ish vaqti: {clinic.workingHours}
                  </div>
                </DetailCard>
              )}

              <DetailCard id="izohlar" title="Izohlar" count={doctor.reviewCount}>
                <RatingBreakdown rating={doctor.rating} count={doctor.reviewCount} breakdown={breakdown} />
                <ReviewList reviews={reviews} />
                <p className="mt-5 text-xs text-muted-foreground">Izohlar namunaviy (demo) ma’lumotlar.</p>
              </DetailCard>
            </div>
          </div>

          {/* Desktop booking sidebar */}
          <aside aria-label="Navbat olish" className="hidden lg:block">
            <div className="sticky top-24">
              <DoctorBookingPanel doctor={doctor} />
            </div>
          </aside>
        </div>

        {similar.length > 0 && (
          <section aria-labelledby="similar-title" className="mt-8 lg:mt-12">
            <div className="mb-4 flex items-end justify-between gap-4 px-5 lg:px-0">
              <h2 id="similar-title" className="text-2xl font-bold">
                O‘xshash mutaxassislar
              </h2>
              <Link
                href={`/doctors?specialty=${doctor.specialty}`}
                className="shrink-0 text-[15px] font-medium text-neutral-700 hover:text-black"
              >
                Barchasi
              </Link>
            </div>
            <ul className="no-scrollbar flex snap-x gap-3 overflow-x-auto px-5 pb-2 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:px-0">
              {similar.map((d) => (
                <li key={d.id} className="w-[240px] shrink-0 snap-start lg:w-auto">
                  <DoctorCard doctor={d} layout="compact" className="h-full" />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <FixedBookingBar href={`/booking/${doctor.id}`} />
    </>
  )
}

function InfoRow({ icon: Icon, label, children }: { icon: typeof Building2; label: string; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-neutral-600">
        <Icon className="size-[18px]" strokeWidth={1.75} aria-hidden />
      </span>
      <span className="text-muted-foreground">{label}:</span>
      <span className="min-w-0 truncate font-medium text-foreground">{children}</span>
    </li>
  )
}

function TimelineBlock({
  icon: Icon,
  title,
  items,
}: {
  icon: typeof Building2
  title: string
  items: { title: string; meta?: string }[]
}) {
  return (
    <div>
      <h3 className="mb-4 flex items-center gap-2 text-[15px] font-semibold">
        <Icon className="size-[18px] text-muted-foreground" strokeWidth={1.75} aria-hidden /> {title}
      </h3>
      <ol className="relative space-y-4 border-l border-border pl-5">
        {items.map((item) => (
          <li key={item.title} className="relative">
            <span className="absolute top-1.5 -left-[25px] size-2.5 rounded-full border-2 border-white bg-black" />
            <p className="text-[15px] text-foreground">{item.title}</p>
            {item.meta && <p className="mt-0.5 text-sm text-muted-foreground">{item.meta}</p>}
          </li>
        ))}
      </ol>
    </div>
  )
}
