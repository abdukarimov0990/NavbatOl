import type { Review, ServiceCategory } from "@/types"
import { hashString } from "@/lib/utils"

/** DEMO DATA — illustrative patient feedback, not real reviews. */
const doctorReviewPool: Omit<Review, "id" | "daysAgo">[] = [
  { author: "Nilufar A.", rating: 5, text: "Shifokor juda e’tiborli ekan. Barcha savollarimga sabr bilan javob berdi, davolash rejasini tushunarli qilib yozib berdi." },
  { author: "Javohir T.", rating: 5, text: "Navbatni online oldim, belgilangan vaqtda qabul qilishdi. Kutish umuman bo‘lmadi." },
  { author: "Mohira S.", rating: 4, text: "Qabul yaxshi o‘tdi, faqat klinikada avtoturargoh topish biroz qiyin bo‘ldi." },
  { author: "Sherzod K.", rating: 5, text: "Professional yondashuv. Ortiqcha tahlillar buyurmadi, faqat keraklilarini." },
  { author: "Dildora M.", rating: 5, text: "Bolam bilan bordik — shifokor bola bilan juda yaxshi muloqot qildi. Tavsiya qilaman." },
  { author: "Akmal R.", rating: 4, text: "Malakali mutaxassis. Qabul 10 daqiqaga kechikdi, lekin ko‘rik sifatli bo‘ldi." },
  { author: "Zilola X.", rating: 5, text: "Online konsultatsiya juda qulay ekan, tahlil natijalarimni batafsil tushuntirib berdi." },
  { author: "Bobur N.", rating: 5, text: "Ikkinchi marta murojaat qilyapman. Har safar natija bor." },
  { author: "Gulchehra O.", rating: 4, text: "Yaxshi shifokor, tushuntirishlari aniq. Narxi biroz yuqoriroq." },
  { author: "Islom Y.", rating: 5, text: "Tez va aniq tashxis. Rahmat!" },
]

const clinicReviewPool: Omit<Review, "id" | "daysAgo">[] = [
  { author: "Shahzoda B.", rating: 5, text: "Klinika toza va shinam. Registratura xodimlari xushmuomala." },
  { author: "Otabek E.", rating: 4, text: "Shifokorlar malakali, lekin dam olish kunlari kutish zali gavjum bo‘ladi." },
  { author: "Madina F.", rating: 5, text: "Online navbat olganim uchun kirish juda tez bo‘ldi. Tahlil natijalari ham o‘z vaqtida tayyor." },
  { author: "Rustam G.", rating: 4, text: "Manzilni topish oson, metroga yaqin. Xizmat sifati yaxshi." },
  { author: "Kamola H.", rating: 5, text: "Butun oilamiz shu yerda ko‘rikdan o‘tadi. Ishonchli joy." },
  { author: "Aziz I.", rating: 3, text: "Shifokor yaxshi, ammo qabul belgilangan vaqtdan 20 daqiqa kech boshlandi." },
  { author: "Sevara J.", rating: 5, text: "Zamonaviy uskunalar, hamma narsa tushuntirib beriladi." },
  { author: "Diyor L.", rating: 4, text: "Narxlar o‘rtacha, xizmat yaxshi. Kartadan to‘lash mumkin." },
]

/** DEMO DATA — illustrative feedback for barbers, stylists and salons. */
const beautyMasterPool: Omit<Review, "id" | "daysAgo">[] = [
  { author: "Jasur M.", rating: 5, text: "Zo‘r usta, aytganimdek qilib berdi. Endi faqat shu yerga kelaman." },
  { author: "Kamola R.", rating: 5, text: "Juda ehtiyotkor va sifatli ishlaydi. Natijadan juda mamnunman." },
  { author: "Sardor A.", rating: 4, text: "Yaxshi chiqdi, faqat 10 daqiqa kutishga to‘g‘ri keldi." },
  { author: "Malika T.", rating: 5, text: "Online navbat juda qulay — kelib, darhol xizmat oldim." },
  { author: "Bekzod U.", rating: 5, text: "Professional yondashuv, asboblar toza. Tavsiya qilaman." },
  { author: "Nodira S.", rating: 5, text: "Maslahatlari ham foydali bo‘ldi, uyda parvarish qilishni tushuntirib berdi." },
]

const beautyVenuePool: Omit<Review, "id" | "daysAgo">[] = [
  { author: "Aziza K.", rating: 5, text: "Salon shinam, ustalar xushmuomala. Hammasi vaqtida boshlandi." },
  { author: "Otabek N.", rating: 5, text: "Muhit zo‘r, choy-qahva bilan kutib olishdi. Narxlar ham me’yorida." },
  { author: "Dilnoza Y.", rating: 4, text: "Xizmat yaxshi, dam olish kunlari biroz gavjum bo‘ladi." },
  { author: "Shoxrux B.", rating: 5, text: "Navbatni ilova orqali oldim, kutmasdan kirdim. Juda qulay." },
  { author: "Gulnoza E.", rating: 5, text: "Tozalik va sifat a’lo darajada." },
]

function pick(pool: Omit<Review, "id" | "daysAgo">[], seed: string, count: number): Review[] {
  const h = hashString(seed)
  const result: Review[] = []
  for (let i = 0; i < count; i++) {
    const item = pool[(h + i * 7) % pool.length]
    result.push({ ...item, id: `${seed}-r${i}`, daysAgo: 2 + ((h >> (i % 16)) % 9) + i * 6 })
  }
  return result
}

export function getDoctorReviews(doctorId: string, count = 4, category: ServiceCategory = "medical") {
  return pick(category === "beauty" ? beautyMasterPool : doctorReviewPool, doctorId, count)
}

export function getClinicReviews(clinicId: string, count = 4, category: ServiceCategory = "medical") {
  return pick(category === "beauty" ? beautyVenuePool : clinicReviewPool, clinicId, count)
}

/** Approximate 5→1 star distribution (percentages) for a given average rating. */
export function getRatingBreakdown(rating: number): number[] {
  const five = Math.round(Math.min(92, Math.max(40, (rating - 3.6) * 62)))
  const four = Math.round((100 - five) * 0.62)
  const three = Math.round((100 - five - four) * 0.6)
  const two = Math.round((100 - five - four - three) * 0.6)
  const one = Math.max(0, 100 - five - four - three - two)
  return [five, four, three, two, one]
}
