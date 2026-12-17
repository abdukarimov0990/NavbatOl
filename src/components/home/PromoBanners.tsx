import Link from "next/link"
import { CalendarClock, Landmark, Rocket, Scissors, type LucideIcon } from "lucide-react"
import { SafeImage } from "@/components/shared/SafeImage"

const slides: { title: string; subtitle: string; Icon: LucideIcon; href: string; image: string; cta: string }[] = [
  {
    title: "Hamkorlikni boshlash",
    subtitle: "Mutaxassis sifatida platformaga qo‘shiling",
    Icon: Rocket,
    href: "/about",
    image: "/images/doctors/m1.jpg",
    cta: "Ko‘rish",
  },
  {
    title: "Sartaroshxona va salonlar",
    subtitle: "Ustaga navbatni kutmasdan oling",
    Icon: Scissors,
    href: "/clinics?category=beauty",
    image: "/images/photos/barber-fade.jpg",
    cta: "Ko‘rish",
  },
  {
    title: "Bugun bo‘sh navbatlar",
    subtitle: "Shu kunning o‘zida qabulga yoziling",
    Icon: CalendarClock,
    href: "/doctors?today=1",
    image: "/images/doctors/f1.jpg",
    cta: "Ko‘rish",
  },
  {
    title: "Davlat poliklinikalari",
    subtitle: "Oilaviy shifokorga navbatni oldindan oling",
    Icon: Landmark,
    href: "/clinics?ownership=state",
    image: "/images/doctors/f7.jpg",
    cta: "Ko‘rish",
  },
]

/** Horizontally scrolling promo cards (the next card peeks in on mobile). */
export function PromoBanners() {
  return (
    <section aria-label="Takliflar" className="-mx-4 sm:-mx-6 lg:mx-0">
      <ul className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 sm:scroll-px-6 sm:px-6 lg:grid lg:grid-cols-2 lg:gap-5 xl:grid-cols-4 lg:overflow-visible lg:px-0">
        {slides.map(({ title, subtitle, Icon, href, image, cta }) => (
          <li key={href} className="w-[85%] shrink-0 snap-start sm:w-[60%] lg:w-auto">
            <div className="relative flex h-full min-h-[172px] items-center gap-3 rounded-3xl bg-sage p-5 sm:p-6">
              <div className="min-w-0 flex-1">
                <h2 className="text-[19px] leading-snug font-bold">{title}</h2>
                <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[17px] leading-snug font-bold">
                  <Icon className="size-[18px] shrink-0" aria-hidden />
                  <span className="truncate">/ {subtitle}</span>
                </p>
                <Link
                  href={href}
                  className="mt-4 inline-flex h-11 items-center rounded-full bg-white px-5 text-[15px] font-medium text-black transition-colors outline-none after:absolute after:inset-0 after:rounded-3xl hover:bg-neutral-50 focus-visible:after:ring-3 focus-visible:after:ring-ring/25"
                >
                  {cta}
                  <span className="sr-only">: {title}</span>
                </Link>
              </div>
              <div className="relative size-[104px] shrink-0 overflow-hidden rounded-full border-[3px] border-white bg-white sm:size-28">
                <SafeImage src={image} alt="" fill sizes="112px" className="object-cover" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
