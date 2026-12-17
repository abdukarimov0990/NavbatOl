import Link from "next/link"
import { ClinicCard } from "@/components/clinics/ClinicCard"
import { DoctorCard } from "@/components/doctors/DoctorCard"
import { SpecialtyIcon } from "@/components/shared/SpecialtyIcon"
import { clinics, isBeautyInstitution } from "@/data/clinics"
import { doctors, getDoctorCategory } from "@/data/doctors"
import { beautySpecialties } from "@/data/specialties"
import { SectionHeading } from "./SectionHeading"

const venues = clinics.filter(isBeautyInstitution)
const masters = doctors
  .filter((d) => getDoctorCategory(d) === "beauty")
  .sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
  .slice(0, 8)

/** Barbershops, beauty salons and SPA — same visual language as the medical sections. */
export function BeautySection() {
  return (
    <section aria-labelledby="beauty-title" className="mt-8 lg:mt-14">
      <SectionHeading id="beauty-title" title="Sartaroshxona va salonlar" href="/clinics?category=beauty" />

      <ul className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-wrap lg:px-0">
        {beautySpecialties.map((s) => (
          <li key={s.id} className="shrink-0">
            <Link
              href={`/doctors?specialty=${s.id}`}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-sage px-4 text-[15px] whitespace-nowrap text-neutral-800 transition-colors hover:bg-[#d6e5da]"
            >
              <SpecialtyIcon id={s.id} className="size-[18px]" />
              {s.name}
            </Link>
          </li>
        ))}
      </ul>

      <div className="-mx-4 sm:-mx-6 lg:mx-0">
        <ul className="no-scrollbar flex snap-x gap-3 overflow-x-auto scroll-px-4 px-4 sm:px-6 lg:grid lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:px-0">
          {venues.map((c) => (
            <li key={c.id} className="w-[85%] max-w-[340px] shrink-0 snap-start sm:w-[340px] lg:w-auto lg:max-w-none">
              <ClinicCard clinic={c} className="h-full" />
            </li>
          ))}
        </ul>
      </div>

      <h3 className="mt-8 mb-4 text-xl font-bold">Top ustalar</h3>
      <div className="-mx-4 sm:-mx-6 lg:mx-0">
        <ul className="no-scrollbar flex snap-x gap-3 overflow-x-auto scroll-px-4 px-4 sm:px-6 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:px-0">
          {masters.map((d) => (
            <li key={d.id} className="w-[70%] max-w-[260px] shrink-0 snap-start lg:w-auto lg:max-w-none">
              <DoctorCard doctor={d} layout="compact" className="h-full" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
