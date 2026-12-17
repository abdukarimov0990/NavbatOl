import { addDays, format, isSameDay, parseISO, startOfDay } from "date-fns"
import type { Appointment, AppointmentStatus, Doctor } from "@/types"
import { hashString } from "./utils"

export const SCHEDULE_DAYS = 14

const WEEKDAYS_SHORT = ["Yak", "Dush", "Sesh", "Chor", "Pay", "Jum", "Shan"]
const WEEKDAYS_LONG = ["Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"]
const MONTHS = [
  "yanvar", "fevral", "mart", "aprel", "may", "iyun",
  "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr",
]

export const toISODate = (date: Date) => format(date, "yyyy-MM-dd")

export function weekdayShort(date: Date) {
  return WEEKDAYS_SHORT[date.getDay()]
}

/** "18-dekabr" */
export function formatDayMonth(date: Date) {
  return `${date.getDate()}-${MONTHS[date.getMonth()]}`
}

/** "Payshanba, 18-dekabr 2026" */
export function formatLongDate(date: Date | string) {
  const d = typeof date === "string" ? parseISO(date) : date
  return `${WEEKDAYS_LONG[d.getDay()]}, ${formatDayMonth(d)} ${d.getFullYear()}`
}

/** "Bugun" / "Ertaga" / "Payshanba, 18-dekabr" */
export function formatRelativeDay(date: Date | string, today: Date) {
  const d = typeof date === "string" ? parseISO(date) : date
  if (isSameDay(d, today)) return "Bugun"
  if (isSameDay(d, addDays(today, 1))) return "Ertaga"
  return `${WEEKDAYS_LONG[d.getDay()]}, ${formatDayMonth(d)}`
}

export function offsetLabel(offset: number) {
  if (offset === 0) return "Bugun"
  if (offset === 1) return "Ertaga"
  return `${offset} kundan so‘ng`
}

/**
 * Deterministic "already booked by someone else" slots so the demo schedule
 * looks realistic without randomness (keeps SSR and client output identical).
 */
export function isSlotTakenByOthers(doctorId: string, offset: number, time: string) {
  return hashString(`${doctorId}:${offset}:${time}`) % 4 === 0
}

function minutes(time: string) {
  const [h, m] = time.split(":").map(Number)
  return h * 60 + m
}

export interface SlotState {
  time: string
  available: boolean
  reason?: "taken" | "past" | "mine"
}

/**
 * Slot availability for a doctor on a given day offset.
 * `now` is optional — when provided, slots earlier than the current time today are disabled.
 */
export function getSlots(
  doctor: Doctor,
  offset: number,
  options: { now?: Date | null; myBookedTimes?: string[] } = {},
): SlotState[] {
  if (!doctor.availableDays.includes(offset)) return []
  const nowMinutes = options.now ? options.now.getHours() * 60 + options.now.getMinutes() : null
  return doctor.availableSlots.map((time) => {
    if (options.myBookedTimes?.includes(time)) return { time, available: false, reason: "mine" }
    if (offset === 0 && nowMinutes !== null && minutes(time) <= nowMinutes + 15)
      return { time, available: false, reason: "past" }
    if (isSlotTakenByOthers(doctor.id, offset, time)) return { time, available: false, reason: "taken" }
    return { time, available: true }
  })
}

/** First bookable slot in the schedule window. */
export function getNextAvailable(doctor: Doctor, now?: Date | null) {
  const days = [...doctor.availableDays].sort((a, b) => a - b)
  for (const offset of days) {
    const slot = getSlots(doctor, offset, { now }).find((s) => s.available)
    if (slot) return { offset, time: slot.time }
  }
  return null
}

export function hasAvailabilityToday(doctor: Doctor) {
  return doctor.availableDays.includes(0)
}

export interface ScheduleDay {
  offset: number
  date: Date
  iso: string
  available: boolean
}

export function getScheduleDays(doctor: Doctor, today: Date, days = SCHEDULE_DAYS): ScheduleDay[] {
  const start = startOfDay(today)
  return Array.from({ length: days }, (_, offset) => {
    const date = addDays(start, offset)
    return { offset, date, iso: toISODate(date), available: doctor.availableDays.includes(offset) }
  })
}

/** Converts an ISO date to a day offset from today (may be negative). */
export function isoToOffset(iso: string, today: Date) {
  const diff = startOfDay(parseISO(iso)).getTime() - startOfDay(today).getTime()
  return Math.round(diff / 86_400_000)
}

export function appointmentDateTime(appt: Pick<Appointment, "date" | "time">) {
  const [h, m] = appt.time.split(":").map(Number)
  const d = parseISO(appt.date)
  d.setHours(h, m, 0, 0)
  return d
}

/** Status is derived: an upcoming appointment whose time has passed is shown as completed. */
export function getAppointmentStatus(appt: Appointment, now: Date | null): AppointmentStatus {
  if (appt.status === "cancelled") return "cancelled"
  if (appt.status === "completed") return "completed"
  if (now && appointmentDateTime(appt).getTime() < now.getTime()) return "completed"
  return "upcoming"
}
