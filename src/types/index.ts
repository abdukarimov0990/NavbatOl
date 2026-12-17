export type AppointmentType = "clinic" | "online" | "home"

export type InstitutionType =
  | "private-clinic"
  | "state-polyclinic"
  | "state-hospital"
  | "family-clinic"
  | "laboratory"
  | "diagnostic-center"
  | "barbershop"
  | "beauty-salon"
  | "spa-center"

/** Top-level service area: healthcare or beauty & wellness */
export type ServiceCategory = "medical" | "beauty"

export type Ownership = "private" | "state"

export type SpecialtyId =
  | "terapevt"
  | "kardiolog"
  | "pediatr"
  | "stomatolog"
  | "nevrolog"
  | "dermatolog"
  | "oftalmolog"
  | "ginekolog"
  | "lor"
  | "urolog"
  | "endokrinolog"
  | "laboratoriya"
  | "sartarosh"
  | "stilist"
  | "kosmetolog"
  | "manikyur"
  | "massaj"
  | "vizajist"

export interface Specialty {
  id: SpecialtyId
  category: ServiceCategory
  name: string
  /** Plural/descriptive label used in headings, e.g. "Kardiologlar" */
  plural: string
  description: string
}

export interface Service {
  name: string
  price: number
}

export interface Doctor {
  id: string
  slug: string
  fullName: string
  gender: "male" | "female"
  photo: string
  specialty: SpecialtyId
  /** Qualification category, e.g. "Oliy toifali shifokor" */
  title: string
  experience: number
  rating: number
  reviewCount: number
  price: number
  clinicId: string
  city: string
  district: string
  address: string
  appointmentTypes: AppointmentType[]
  /**
   * Day offsets from "today" on which the doctor receives patients (0 = today).
   * Stored relative so the demo schedule never goes stale.
   */
  availableDays: number[]
  availableSlots: string[]
  description: string
  education: string[]
  workHistory: { place: string; period: string }[]
  specializations: string[]
  services: Service[]
  languages: string[]
  featured?: boolean
}

export interface Clinic {
  id: string
  slug: string
  name: string
  type: InstitutionType
  ownership: Ownership
  image: string
  gallery: string[]
  logo?: string
  rating: number
  reviewCount: number
  region: string
  city: string
  district: string
  address: string
  landmark?: string
  phone: string
  workingHours: string
  /** Day indices (0 = Sunday) on which the institution is open */
  workingDays: number[]
  doctorCount: number
  specialties: SpecialtyId[]
  services: string[]
  facilities: string[]
  description: string
  /** Position on the demo map, in percent of the map box */
  mapPosition: { x: number; y: number }
  featured?: boolean
}

export type AppointmentStatus = "upcoming" | "completed" | "cancelled"

export interface Appointment {
  id: string
  doctorId: string
  clinicId: string
  type: AppointmentType
  /** ISO date, YYYY-MM-DD */
  date: string
  time: string
  patient: {
    firstName: string
    lastName: string
    phone: string
    birthDate?: string
    note?: string
  }
  price: number
  status: AppointmentStatus
  createdAt: string
  cancelledAt?: string
}

export interface Review {
  id: string
  author: string
  rating: number
  /** Days ago */
  daysAgo: number
  text: string
}

export interface Location {
  region: string
  city: string
  districts: string[]
}
