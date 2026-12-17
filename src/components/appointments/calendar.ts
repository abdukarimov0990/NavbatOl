import { getAppointmentTypeMeta } from "@/data/appointments"
import { getClinicById } from "@/data/clinics"
import { getDoctorById, providerName, getDoctorCategory } from "@/data/doctors"
import { appointmentDateTime } from "@/lib/schedule"
import type { Appointment } from "@/types"

const pad = (n: number) => n.toString().padStart(2, "0")
const icsDate = (d: Date) =>
  `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`
const escape = (s: string) => s.replace(/[\\,;]/g, (m) => `\\${m}`).replace(/\n/g, "\\n")

/** Downloads an .ics calendar file for the appointment. Call from an event handler. */
export function downloadIcs(appointment: Appointment) {
  const doctor = getDoctorById(appointment.doctorId)
  const clinic = getClinicById(appointment.clinicId)
  const start = appointmentDateTime(appointment)
  const end = new Date(start.getTime() + 30 * 60_000)
  const location =
    appointment.type === "clinic" && clinic ? `${clinic.name}, ${clinic.city}, ${clinic.address}` : getAppointmentTypeMeta(appointment.type, getDoctorCategory(doctor)).label
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//OnlineNavbat//Demo//UZ",
    "BEGIN:VEVENT",
    `UID:${appointment.id}@onlinenavbat.demo`,
    `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${escape(`Qabul: ${doctor ? providerName(doctor) : ""}`)}`,
    `LOCATION:${escape(location)}`,
    `DESCRIPTION:${escape(`Bron raqami: ${appointment.id} (Online Navbat demo)`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ]
  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `online-navbat-${appointment.id}.ics`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
