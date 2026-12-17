import Link from "next/link"
import { Clock, Landmark, MapPin } from "lucide-react"
import { StateBadge } from "@/components/shared/Badges"
import { NextAvailable } from "@/components/shared/NextAvailable"
import { stateClinics } from "@/data/clinics"
import { getDoctorsByClinic } from "@/data/doctors"
import { SectionHeading } from "./SectionHeading"

export function GovernmentInstitutions() {
  return (
    <section aria-labelledby="gov-title" className="mt-8 lg:mt-14">
      <SectionHeading id="gov-title" title="Davlat muassasalari" href="/clinics?ownership=state" />
      <div className="-mx-4 sm:-mx-6 lg:mx-0">
        <ul className="no-scrollbar flex snap-x gap-3 overflow-x-auto scroll-px-4 px-4 sm:px-6 lg:grid lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:px-0">
          {stateClinics.map((c) => (
            <li key={c.id} className="w-[85%] max-w-[340px] shrink-0 snap-start sm:w-[340px] lg:w-auto lg:max-w-none">
              <article className="relative flex h-full flex-col rounded-3xl bg-white p-5 transition-shadow hover:shadow-card-hover">
                <div className="flex items-start gap-3">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-sage text-state">
                    <Landmark className="size-6" strokeWidth={1.75} aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <h3 className="line-clamp-2 text-[16px] leading-snug font-semibold">
                      <Link
                        href={`/clinics/${c.slug}`}
                        className="outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:after:ring-3 focus-visible:after:ring-ring/25"
                      >
                        {c.name}
                      </Link>
                    </h3>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {c.city}, {c.district}
                    </p>
                  </div>
                </div>
                <StateBadge className="mt-4 self-start" />
                <dl className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                  <div className="flex items-start gap-2">
                    <dt className="sr-only">Manzil</dt>
                    <MapPin className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} aria-hidden />
                    <dd className="line-clamp-1">{c.address}</dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <dt className="sr-only">Ish vaqti</dt>
                    <Clock className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
                    <dd>{c.workingHours}</dd>
                  </div>
                </dl>
                <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Xizmatlar">
                  {c.services.slice(0, 2).map((s) => (
                    <li key={s} className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground">
                      {s}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex items-center justify-between border-t border-border pt-4 text-sm">
                  <span className="text-muted-foreground">Eng yaqin navbat</span>
                  <NextAvailable doctors={getDoctorsByClinic(c.id)} compact />
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-3 text-xs text-faint">
        Ma’lumotlar namunaviy; muassasalar platforma tomonidan tasdiqlanmagan.
      </p>
    </section>
  )
}
