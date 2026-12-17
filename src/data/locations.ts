import type { Location } from "@/types"

export const locations: Location[] = [
  {
    region: "Toshkent shahri",
    city: "Toshkent",
    districts: [
      "Chilonzor",
      "Yunusobod",
      "Mirzo Ulug‘bek",
      "Yakkasaroy",
      "Mirobod",
      "Shayxontohur",
      "Olmazor",
      "Sergeli",
      "Yashnobod",
      "Uchtepa",
    ],
  },
  { region: "Samarqand viloyati", city: "Samarqand", districts: ["Samarqand shahri", "Siyob"] },
  { region: "Buxoro viloyati", city: "Buxoro", districts: ["Buxoro shahri"] },
  { region: "Andijon viloyati", city: "Andijon", districts: ["Andijon shahri"] },
  { region: "Farg‘ona viloyati", city: "Farg‘ona", districts: ["Farg‘ona shahri"] },
]

export const regions = locations.map((l) => l.region)
export const cities = locations.map((l) => l.city)

export function getDistricts(city?: string) {
  if (!city) return locations.flatMap((l) => l.districts)
  return locations.find((l) => l.city === city)?.districts ?? []
}

/** Flat list of "City, District" pairs used by search autocomplete */
export const placeOptions = locations.flatMap((l) => [
  { label: l.city, city: l.city, district: undefined as string | undefined },
  ...l.districts
    .filter((d) => d !== `${l.city} shahri`)
    .map((d) => ({ label: `${l.city}, ${d}`, city: l.city, district: d })),
])
