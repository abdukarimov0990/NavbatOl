import { DoctorCard } from "@/components/doctors/DoctorCard"
import { doctors } from "@/data/doctors"
import { SectionHeading } from "./SectionHeading"

const top = [...doctors].sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || b.rating - a.rating).slice(0, 8)

export function TopDoctors() {
  return (
    <section aria-labelledby="top-doctors-title" className="mt-8 lg:mt-14">
      <SectionHeading id="top-doctors-title" title="Top mutaxassislar" href="/doctors?sort=rating" />
      <div className="-mx-4 sm:-mx-6 lg:mx-0">
        <ul className="no-scrollbar flex snap-x gap-3 overflow-x-auto scroll-px-4 px-4 sm:px-6 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:px-0">
          {top.map((d) => (
            <li key={d.id} className="w-[70%] max-w-[260px] shrink-0 snap-start sm:w-[260px] lg:w-auto lg:max-w-none">
              <DoctorCard doctor={d} layout="compact" className="h-full" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
