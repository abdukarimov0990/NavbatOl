import type { Specialty, SpecialtyId } from "@/types"

export const specialties: Specialty[] = [
  { id: "terapevt", name: "Terapevt", plural: "Terapevtlar", description: "Umumiy ko‘rik va maslahat" },
  { id: "kardiolog", name: "Kardiolog", plural: "Kardiologlar", description: "Yurak va qon tomirlar" },
  { id: "pediatr", name: "Pediatr", plural: "Pediatrlar", description: "Bolalar salomatligi" },
  { id: "stomatolog", name: "Stomatolog", plural: "Stomatologlar", description: "Tish va og‘iz bo‘shlig‘i" },
  { id: "nevrolog", name: "Nevrolog", plural: "Nevrologlar", description: "Asab tizimi" },
  { id: "dermatolog", name: "Dermatolog", plural: "Dermatologlar", description: "Teri kasalliklari" },
  { id: "oftalmolog", name: "Oftalmolog", plural: "Oftalmologlar", description: "Ko‘z salomatligi" },
  { id: "ginekolog", name: "Ginekolog", plural: "Ginekologlar", description: "Ayollar salomatligi" },
  { id: "lor", name: "LOR", plural: "LOR shifokorlari", description: "Quloq, burun, tomoq" },
  { id: "urolog", name: "Urolog", plural: "Urologlar", description: "Siydik yo‘llari" },
  { id: "endokrinolog", name: "Endokrinolog", plural: "Endokrinologlar", description: "Gormonlar va qandli diabet" },
  { id: "laboratoriya", name: "Laboratoriya", plural: "Laboratoriya mutaxassislari", description: "Tahlillar va tekshiruvlar" },
]

const byId = new Map(specialties.map((s) => [s.id, s]))

export function getSpecialty(id: SpecialtyId | string) {
  return byId.get(id as SpecialtyId)
}

export function getSpecialtyName(id: SpecialtyId | string) {
  return byId.get(id as SpecialtyId)?.name ?? id
}
