import type { Appointment, AppointmentType, Doctor } from "@/types"
import type { PatientFormValues } from "./validations"

/** Demo-only booking reference, e.g. "NB-7K3QX9". Call from event handlers only. */
export function generateBookingId() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  let id = ""
  for (let i = 0; i < 6; i++) id += alphabet[Math.floor(Math.random() * alphabet.length)]
  return `NB-${id}`
}

export function createMockAppointment(input: {
  doctor: Doctor
  type: AppointmentType
  date: string
  time: string
  patient: PatientFormValues
}): Appointment {
  const { doctor, type, date, time, patient } = input
  return {
    id: generateBookingId(),
    doctorId: doctor.id,
    clinicId: doctor.clinicId,
    type,
    date,
    time,
    price: doctor.price,
    status: "upcoming",
    createdAt: new Date().toISOString(),
    patient: {
      firstName: patient.firstName,
      lastName: patient.lastName,
      phone: `+998${patient.phone}`,
      birthDate: patient.birthDate || undefined,
      note: patient.note?.trim() || undefined,
    },
  }
}

/** Simulates network latency so the UI can show its pending state. */
export function simulateRequest(ms = 900) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms))
}
