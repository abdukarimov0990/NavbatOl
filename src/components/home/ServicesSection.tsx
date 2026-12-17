import Link from "next/link"
import { SpecialtyIcon } from "@/components/shared/SpecialtyIcon"
import { specialties } from "@/data/specialties"
import type { SpecialtyId } from "@/types"
import { SectionHeading } from "./SectionHeading"

const hints: Partial<Record<SpecialtyId, string>> = {
  terapevt: "umumiy shifokor",
  kardiolog: "yurak shifokori",
  pediatr: "bolalar shifokori",
  stomatolog: "tish shifokori",
  nevrolog: "asab shifokori",
  dermatolog: "teri shifokori",
  oftalmolog: "Ko‘z shifokori",
  ginekolog: "ayollar shifokori",
  lor: "quloq, burun, tomoq",
  urolog: "siydik yo‘llari",
  endokrinolog: "gormonlar",
  laboratoriya: "tahlillar",
  sartarosh: "erkaklar",
  stilist: "ayollar",
  massaj: "SPA",
}

// Interleave healthcare and beauty so both are visible in the first columns
const medical = specialties.filter((s) => s.category === "medical")
const beauty = specialties.filter((s) => s.category === "beauty")
const ordered = medical.flatMap((m, i) => (beauty[i] ? [m, beauty[i]] : [m]))

/** Two rows of icon chips that scroll horizontally together. */
export function ServicesSection() {
  return (
    <section aria-labelledby="services-title" className="mt-8 lg:mt-14">
      <SectionHeading id="services-title" title="Xizmatlar" href="/doctors" />
      <div className="-mx-4 sm:-mx-6 lg:mx-0">
        <ul className="no-scrollbar grid auto-cols-max grid-flow-col grid-rows-2 gap-2.5 overflow-x-auto px-4 sm:px-6 lg:flex lg:flex-wrap lg:overflow-visible lg:px-0">
          {ordered.map((s) => (
            <li key={s.id}>
              <Link
                href={`/doctors?specialty=${s.id}`}
                className="inline-flex h-14 items-center gap-3 rounded-2xl border border-border bg-white px-4 text-[16px] whitespace-nowrap text-neutral-600 transition-colors hover:border-neutral-300 hover:text-black"
              >
                <SpecialtyIcon id={s.id} className="size-5 text-neutral-500" />
                {s.name}
                {hints[s.id] && <span className="-ml-1.5">({hints[s.id]})</span>}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
