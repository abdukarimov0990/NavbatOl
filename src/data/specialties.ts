import type { Specialty, SpecialtyId } from "@/types"

export const specialties: Specialty[] = [
  { id: "terapevt", category: "medical", name: "Terapevt", plural: "Terapevtlar", description: "Umumiy ko‘rik va maslahat" },
  { id: "kardiolog", category: "medical", name: "Kardiolog", plural: "Kardiologlar", description: "Yurak va qon tomirlar" },
  { id: "pediatr", category: "medical", name: "Pediatr", plural: "Pediatrlar", description: "Bolalar salomatligi" },
  { id: "stomatolog", category: "medical", name: "Stomatolog", plural: "Stomatologlar", description: "Tish va og‘iz bo‘shlig‘i" },
  { id: "nevrolog", category: "medical", name: "Nevrolog", plural: "Nevrologlar", description: "Asab tizimi" },
  { id: "dermatolog", category: "medical", name: "Dermatolog", plural: "Dermatologlar", description: "Teri kasalliklari" },
  { id: "oftalmolog", category: "medical", name: "Oftalmolog", plural: "Oftalmologlar", description: "Ko‘z salomatligi" },
  { id: "ginekolog", category: "medical", name: "Ginekolog", plural: "Ginekologlar", description: "Ayollar salomatligi" },
  { id: "lor", category: "medical", name: "LOR", plural: "LOR shifokorlari", description: "Quloq, burun, tomoq" },
  { id: "urolog", category: "medical", name: "Urolog", plural: "Urologlar", description: "Siydik yo‘llari" },
  { id: "endokrinolog", category: "medical", name: "Endokrinolog", plural: "Endokrinologlar", description: "Gormonlar va qandli diabet" },
  { id: "laboratoriya", category: "medical", name: "Laboratoriya", plural: "Laboratoriya mutaxassislari", description: "Tahlillar va tekshiruvlar" },
  { id: "sartarosh", category: "beauty", name: "Sartarosh", plural: "Sartaroshlar", description: "Erkaklar soch turmagi va soqol" },
  { id: "stilist", category: "beauty", name: "Soch stilisti", plural: "Soch stilistlari", description: "Ayollar soch turmagi va bo‘yash" },
  { id: "kosmetolog", category: "beauty", name: "Kosmetolog", plural: "Kosmetologlar", description: "Yuz terisi parvarishi" },
  { id: "manikyur", category: "beauty", name: "Manikyur ustasi", plural: "Manikyur ustalari", description: "Manikyur va pedikyur" },
  { id: "massaj", category: "beauty", name: "Massajchi", plural: "Massajchilar", description: "Massaj va SPA" },
  { id: "vizajist", category: "beauty", name: "Vizajist", plural: "Vizajistlar", description: "Pardoz va obraz" },
]

export const serviceCategories = [
  { id: "medical" as const, label: "Tibbiyot", description: "Shifokorlar, klinikalar va laboratoriyalar" },
  { id: "beauty" as const, label: "Go‘zallik va parvarish", description: "Sartaroshxonalar, salonlar, SPA" },
]

export const medicalSpecialties = specialties.filter((s) => s.category === "medical")
export const beautySpecialties = specialties.filter((s) => s.category === "beauty")

const byId = new Map(specialties.map((s) => [s.id, s]))

export function getSpecialty(id: SpecialtyId | string) {
  return byId.get(id as SpecialtyId)
}

export function getSpecialtyCategory(id: SpecialtyId | string) {
  return byId.get(id as SpecialtyId)?.category ?? "medical"
}

export function getSpecialtyName(id: SpecialtyId | string) {
  return byId.get(id as SpecialtyId)?.name ?? id
}
