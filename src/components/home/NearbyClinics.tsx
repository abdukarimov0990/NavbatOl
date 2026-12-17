import { ClinicCard } from "@/components/clinics/ClinicCard"
import { clinics, isBeautyInstitution } from "@/data/clinics"
import { SectionHeading } from "./SectionHeading"

// Demo "nearby": Tashkent institutions, private and state mixed
const nearby = clinics.filter((c) => c.city === "Toshkent" && !isBeautyInstitution(c)).slice(0, 6)

export function NearbyClinics() {
  return (
    <section aria-labelledby="nearby-title" className="mt-8 lg:mt-14">
      <SectionHeading id="nearby-title" title="Yaqin atrofdagilar" href="/clinics" />
      <div className="-mx-4 sm:-mx-6 lg:mx-0">
        <ul className="no-scrollbar flex snap-x gap-3 overflow-x-auto scroll-px-4 px-4 sm:px-6 lg:grid lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:px-0">
          {nearby.map((c) => (
            <li key={c.id} className="w-[85%] max-w-[340px] shrink-0 snap-start sm:w-[340px] lg:w-auto lg:max-w-none">
              <ClinicCard clinic={c} className="h-full" />
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-3 text-xs text-faint">Joylashuv aniqlanmaydi — demo rejimda Toshkentdagi muassasalar ko‘rsatiladi.</p>
    </section>
  )
}
