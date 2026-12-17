import { PromoBanners } from "@/components/home/PromoBanners"
import { SearchWidget } from "@/components/home/SearchWidget"
import { ServicesSection } from "@/components/home/ServicesSection"
import { TopDoctors } from "@/components/home/TopDoctors"
import { NearbyClinics } from "@/components/home/NearbyClinics"
import { BeautySection } from "@/components/home/BeautySection"
import { GovernmentInstitutions } from "@/components/home/GovernmentInstitutions"
import { HowItWorks } from "@/components/home/HowItWorks"
import { MapFab } from "@/components/home/MapFab"

export default function HomePage() {
  return (
    <div className="container-page pt-2 pb-10 lg:pt-6 lg:pb-20">
      <h1 className="sr-only">Online Navbat — shifokor va ustalarga online navbat olish</h1>
      <PromoBanners />
      <div className="mt-6 lg:mx-auto lg:mt-10 lg:max-w-3xl">
        <SearchWidget />
      </div>
      <ServicesSection />
      <TopDoctors />
      <NearbyClinics />
      <BeautySection />
      <GovernmentInstitutions />
      <HowItWorks />
      <p className="mt-10 text-center text-xs text-faint">
        Demo versiya: barcha mutaxassislar, muassasalar va jadvallar namunaviy ma’lumotlardir.
      </p>
      <MapFab />
    </div>
  )
}
