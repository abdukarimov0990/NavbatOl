import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** 150000 -> "150 000 so‘m" */
export function formatPrice(value: number) {
  const digits = Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ")
  return `${digits} so‘m`
}

/** Normalises Uzbek Latin text for forgiving search (apostrophe variants, case). */
export function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[‘’ʻʼ`'´]/g, "")
    .replace(/\s+/g, " ")
    .trim()
}

export function matches(haystack: string | string[], needle: string) {
  const n = normalize(needle)
  if (!n) return true
  const list = Array.isArray(haystack) ? haystack : [haystack]
  return list.some((h) => normalize(h).includes(n))
}

/** Deterministic 32-bit hash — used to derive stable demo data (booked slots, reviews). */
export function hashString(input: string) {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function pluralReviews(count: number) {
  return `${count} ta sharh`
}

export function initials(name: string) {
  return name
    .replace(/^Dr\.?\s*/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase()
}

/** +998901234567 -> +998 90 123 45 67 */
export function formatPhone(phone: string) {
  const d = phone.replace(/\D/g, "")
  const local = d.startsWith("998") ? d.slice(3) : d
  if (local.length !== 9) return phone
  return `+998 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5, 7)} ${local.slice(7, 9)}`
}

/** Consultation price label; state institutions may receive patients free of charge. */
export function formatConsultPrice(price: number) {
  return price === 0 ? "Bepul" : formatPrice(price)
}
