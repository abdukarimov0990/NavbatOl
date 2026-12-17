import { z } from "zod"

/** Uzbekistan mobile/landline operator prefixes (two digits after +998). */
const UZ_PREFIXES = ["20", "33", "50", "55", "61", "62", "65", "66", "67", "69", "70", "71", "72", "73", "74", "75", "76", "77", "78", "79", "88", "90", "91", "93", "94", "95", "97", "98", "99"]

/** Accepts the 9 local digits (without +998). */
export const uzPhoneSchema = z
  .string()
  .transform((v) => v.replace(/\D/g, ""))
  .refine((v) => v.length === 9, "Telefon raqami 9 ta raqamdan iborat bo‘lishi kerak")
  .refine((v) => UZ_PREFIXES.includes(v.slice(0, 2)), "Operator kodi noto‘g‘ri")

const nameSchema = (label: string) =>
  z
    .string()
    .trim()
    .min(2, `${label} kamida 2 ta harfdan iborat bo‘lsin`)
    .max(40, `${label} juda uzun`)
    .regex(/^[A-Za-zА-Яа-яЁёЎўҚқҒғҲҳ‘’'ʻʼ\- ]+$/, `${label} faqat harflardan iborat bo‘lsin`)

export const patientSchema = z.object({
  firstName: nameSchema("Ism"),
  lastName: nameSchema("Familiya"),
  phone: uzPhoneSchema,
  birthDate: z
    .string()
    .optional()
    .refine((v) => !v || !Number.isNaN(Date.parse(v)), "Sana noto‘g‘ri")
    .refine((v) => !v || new Date(v).getFullYear() >= 1900, "Sana noto‘g‘ri"),
  note: z.string().max(300, "Izoh 300 belgidan oshmasin").optional(),
})

export type PatientFormInput = z.input<typeof patientSchema>
export type PatientFormValues = z.output<typeof patientSchema>

export const loginPhoneSchema = z.object({ phone: uzPhoneSchema })
export const otpSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "6 xonali kodni kiriting"),
})

/** Formats raw digits as "90 123 45 67" while typing. */
export function formatLocalPhone(raw: string) {
  const d = raw.replace(/\D/g, "").slice(0, 9)
  const parts = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean)
  return parts.join(" ")
}
