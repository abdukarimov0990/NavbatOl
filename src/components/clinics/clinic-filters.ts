import { clinics, getInstitutionCategory } from "@/data/clinics"
import { getDoctorsByClinic } from "@/data/doctors"
import { getNextAvailable } from "@/lib/schedule"
import { matches } from "@/lib/utils"
import { getSpecialtyName } from "@/data/specialties"
import type { Clinic, InstitutionType, ServiceCategory, SpecialtyId } from "@/types"

export interface ClinicFilterValues {
  q: string
  category: ServiceCategory | ""
  type: InstitutionType | ""
  ownership: "state" | "private" | ""
  region: string
  city: string
  district: string
  rating: number
  specialty: SpecialtyId | ""
  open: boolean
  available: boolean
  view: "list" | "map"
  sort: "recommended" | "rating" | "doctors"
}

export const FILTER_KEYS = [
  "q",
  "category",
  "type",
  "ownership",
  "region",
  "city",
  "district",
  "rating",
  "specialty",
  "open",
  "available",
  "view",
  "sort",
] as const

export function parseClinicFilters(params: URLSearchParams): ClinicFilterValues {
  const ownership = params.get("ownership")
  const category = params.get("category")
  const view = params.get("view")
  const sort = params.get("sort")
  return {
    q: params.get("q") ?? "",
    category: category === "medical" || category === "beauty" ? category : "",
    type: (params.get("type") as InstitutionType) ?? "",
    ownership: ownership === "state" || ownership === "private" ? ownership : "",
    region: params.get("region") ?? "",
    city: params.get("city") ?? "",
    district: params.get("district") ?? "",
    rating: Number(params.get("rating")) || 0,
    specialty: (params.get("specialty") as SpecialtyId) ?? "",
    open: params.get("open") === "1",
    available: params.get("available") === "1",
    view: view === "map" ? "map" : "list",
    sort: sort === "rating" || sort === "doctors" ? sort : "recommended",
  }
}

export function isOpenOn(clinic: Clinic, now: Date) {
  return clinic.workingDays.includes(now.getDay())
}

/** Some doctor of the clinic has a free slot within the next 3 days. */
export function hasSoonAvailability(clinic: Clinic, now: Date | null) {
  return getDoctorsByClinic(clinic.id).some((d) => {
    const next = getNextAvailable(d, now)
    return next !== null && next.offset <= 3
  })
}

export function filterClinics(f: ClinicFilterValues, now: Date | null): Clinic[] {
  const result = clinics.filter((c) => {
    if (f.q) {
      const hay = [c.name, c.address, c.city, c.district, ...c.services, ...c.specialties.map(getSpecialtyName)]
      if (!matches(hay, f.q)) return false
    }
    if (f.category && getInstitutionCategory(c.type) !== f.category) return false
    if (f.type && c.type !== f.type) return false
    if (f.ownership && c.ownership !== f.ownership) return false
    if (f.region && c.region !== f.region) return false
    if (f.city && c.city !== f.city) return false
    if (f.district && c.district !== f.district) return false
    if (f.rating && c.rating < f.rating) return false
    if (f.specialty && !c.specialties.includes(f.specialty)) return false
    if (f.open && now && !isOpenOn(c, now)) return false
    if (f.available && !hasSoonAvailability(c, now)) return false
    return true
  })

  if (f.sort === "rating") return [...result].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
  if (f.sort === "doctors") return [...result].sort((a, b) => b.doctorCount - a.doctorCount)
  // Recommended: featured first, then rating weighted by review volume
  const score = (c: Clinic) => (c.featured ? 1 : 0) + c.rating + Math.log10(c.reviewCount + 1) * 0.15
  return [...result].sort((a, b) => score(b) - score(a))
}

export function countActiveFilters(f: ClinicFilterValues) {
  return [f.category, f.type, f.ownership, f.region, f.city, f.district, f.rating, f.specialty, f.open, f.available].filter(Boolean)
    .length
}
