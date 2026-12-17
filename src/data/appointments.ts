import type { AppointmentStatus, AppointmentType, ServiceCategory } from "@/types"

export const appointmentTypeMeta: Record<
  AppointmentType,
  { label: string; short: string; description: string }
> = {
  clinic: {
    label: "Klinikada qabul",
    short: "Klinikada",
    description: "Muassasaga borib, shifokor bilan yuzma-yuz uchrashasiz",
  },
  online: {
    label: "Online konsultatsiya",
    short: "Online",
    description: "Video qo‘ng‘iroq orqali uydan turib maslahat olasiz",
  },
  home: {
    label: "Uyga tashrif",
    short: "Uyga tashrif",
    description: "Shifokor yoki hamshira ko‘rsatilgan manzilga keladi",
  },
}

export const appointmentStatusMeta: Record<AppointmentStatus, { label: string }> = {
  upcoming: { label: "Kutilayotgan" },
  completed: { label: "Yakunlangan" },
  cancelled: { label: "Bekor qilingan" },
}

/** Beauty venues use salon wording instead of clinic wording. */
const beautyTypeMeta: Partial<Record<AppointmentType, { label: string; short: string; description: string }>> = {
  clinic: { label: "Salonda", short: "Salonda", description: "Salonga kelib, ustaning o‘zida xizmat olasiz" },
  home: { label: "Uyga chiqish", short: "Uyga chiqish", description: "Usta ko‘rsatilgan manzilga keladi" },
}

export function getAppointmentTypeMeta(type: AppointmentType, category: ServiceCategory = "medical") {
  return (category === "beauty" && beautyTypeMeta[type]) || appointmentTypeMeta[type]
}
