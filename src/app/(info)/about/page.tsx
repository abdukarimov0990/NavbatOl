import type { Metadata } from "next"
import Link from "next/link"
import { CalendarCheck, Landmark, Search, ShieldCheck } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { DemoNote, InfoShell } from "../InfoShell"

export const metadata: Metadata = {
  title: "Platforma haqida",
  description: "Online Navbat — shifokorlar va tibbiyot muassasalariga online navbat olish platformasi.",
}

const points = [
  { Icon: Search, title: "Bir joyda qidiruv", text: "Xususiy klinikalar, davlat poliklinikalari, laboratoriyalar va diagnostika markazlari yagona katalogda." },
  { Icon: CalendarCheck, title: "Online navbat", text: "Qulay sana va vaqtni tanlab, qo‘ng‘iroq qilmasdan navbat band qilish." },
  { Icon: Landmark, title: "Davlat va xususiy", text: "Davlat muassasalari alohida belgilanadi, shunda tanlov aniq va tushunarli bo‘ladi." },
  { Icon: ShieldCheck, title: "Shaffoflik", text: "Narxlar, ish vaqti, manzil va bemorlar fikri oldindan ko‘rinadi." },
]

export default function AboutPage() {
  return (
    <InfoShell plain
      eyebrow="Platforma haqida"
      title="Navbat uchun navbatda turmang"
      lead="Online Navbat — O‘zbekistondagi shifokorlar, klinikalar, sartaroshxonalar va go‘zallik salonlariga online navbat olishni soddalashtiruvchi platforma."
    >
      <DemoNote />
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {points.map(({ Icon, title, text }) => (
          <div key={title} className="rounded-3xl bg-white p-6">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-secondary text-black">
              <Icon className="size-5" aria-hidden />
            </span>
            <h2 className="mt-4 font-semibold">{title}</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-3xl bg-black p-6 sm:p-8 text-white">
        <h2 className="text-xl font-semibold text-white">Bizning maqsadimiz</h2>
        <p className="mt-2 max-w-2xl text-slate-300">
          Bemor uchun to‘g‘ri mutaxassisni topish va qabulga yozilish bir necha daqiqadan oshmasligi kerak. Muassasalar
          uchun esa — registratura yukini kamaytirish va qabul jadvalini oldindan rejalashtirish.
        </p>
        <Link href="/doctors" className={`${buttonVariants({ size: "lg" })} mt-6`}>
          Mutaxassis topish
        </Link>
      </div>
    </InfoShell>
  )
}
