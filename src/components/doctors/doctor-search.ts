import { doctors } from "@/data/doctors"
import { getClinicById } from "@/data/clinics"
import { getSpecialtyCategory, getSpecialtyName } from "@/data/specialties"
import { getSlots, hasAvailabilityToday, isoToOffset } from "@/lib/schedule"
import { matches } from "@/lib/utils"
import type { Doctor, InstitutionType, ServiceCategory, SpecialtyId } from "@/types"

export const PRICE_MAX = 300_000
export const PAGE_SIZE = 9

export type SortKey = "recommended" | "rating" | "price-asc" | "price-desc" | "experience"

export const sortOptions: { value: SortKey; label: string }[] = [
  { value: "recommended", label: "Tavsiya etilgan" },
  { value: "rating", label: "Reyting bo‘yicha" },
  { value: "price-asc", label: "Narx: arzonidan" },
  { value: "price-desc", label: "Narx: qimmatidan" },
  { value: "experience", label: "Tajriba bo‘yicha" },
]

export interface DoctorFiltersState {
  q: string
  category: ServiceCategory | ""
  specialty: SpecialtyId[]
  city: string
  district: string
  type: InstitutionType | ""
  ownership: "state" | "private" | ""
  date: string
  exp: number
  rating: number
  minPrice: number
  maxPrice: number
  online: boolean
  today: boolean
  sort: SortKey
  view: "grid" | "list"
  page: number
}

const num = (v: string | null, fallback: number) => {
  const n = Number(v)
  return v !== null && v !== "" && Number.isFinite(n) ? n : fallback
}

export function parseFilters(params: URLSearchParams): DoctorFiltersState {
  const sort = params.get("sort") as SortKey | null
  const ownership = params.get("ownership")
  const category = params.get("category")
  return {
    q: params.get("q") ?? "",
    category: category === "medical" || category === "beauty" ? category : "",
    specialty: (params.get("specialty") ?? "").split(",").filter(Boolean) as SpecialtyId[],
    city: params.get("city") ?? "",
    district: params.get("district") ?? "",
    type: (params.get("type") ?? "") as InstitutionType | "",
    ownership: ownership === "state" || ownership === "private" ? ownership : "",
    date: params.get("date") ?? "",
    exp: num(params.get("exp"), 0),
    rating: num(params.get("rating"), 0),
    minPrice: num(params.get("minPrice"), 0),
    maxPrice: num(params.get("maxPrice"), PRICE_MAX),
    online: params.get("online") === "1",
    today: params.get("today") === "1",
    sort: sort && sortOptions.some((o) => o.value === sort) ? sort : "recommended",
    view: params.get("view") === "list" ? "list" : "grid",
    page: Math.max(1, num(params.get("page"), 1)),
  }
}

/** Number of active "narrowing" filters (excludes q, sort, view, page). */
export function countActiveFilters(f: DoctorFiltersState) {
  let n = f.specialty.length
  if (f.category) n++
  if (f.city) n++
  if (f.district) n++
  if (f.type) n++
  if (f.ownership) n++
  if (f.date) n++
  if (f.exp) n++
  if (f.rating) n++
  if (f.minPrice > 0 || f.maxPrice < PRICE_MAX) n++
  if (f.online) n++
  if (f.today) n++
  return n
}

export function filterDoctors(f: DoctorFiltersState, now: Date | null): Doctor[] {
  const dateOffset = f.date && now ? isoToOffset(f.date, now) : null

  const result = doctors.filter((d) => {
    const clinic = getClinicById(d.clinicId)
    if (f.q && !matches([d.fullName, getSpecialtyName(d.specialty), clinic?.name ?? "", d.district, d.city], f.q))
      return false
    if (f.category && getSpecialtyCategory(d.specialty) !== f.category) return false
    if (f.specialty.length && !f.specialty.includes(d.specialty)) return false
    if (f.city && d.city !== f.city) return false
    if (f.district && d.district !== f.district) return false
    if (f.type && clinic?.type !== f.type) return false
    if (f.ownership && clinic?.ownership !== f.ownership) return false
    if (f.exp && d.experience < f.exp) return false
    if (f.rating && d.rating < f.rating) return false
    if (d.price < f.minPrice || d.price > f.maxPrice) return false
    if (f.online && !d.appointmentTypes.includes("online")) return false
    if (f.today && !hasAvailabilityToday(d)) return false
    if (dateOffset !== null) {
      if (dateOffset < 0) return false
      if (!getSlots(d, dateOffset, { now }).some((s) => s.available)) return false
    }
    return true
  })

  const score = (d: Doctor) => (d.featured ? 1000 : 0) + d.rating * Math.log(d.reviewCount + 1)
  const sorters: Record<SortKey, (a: Doctor, b: Doctor) => number> = {
    recommended: (a, b) => score(b) - score(a),
    rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    experience: (a, b) => b.experience - a.experience,
  }
  return result.sort(sorters[f.sort])
}
