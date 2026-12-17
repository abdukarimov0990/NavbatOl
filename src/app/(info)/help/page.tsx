import type { Metadata } from "next"
import Link from "next/link"
import { ChevronDown } from "lucide-react"
import { DemoNote, InfoShell } from "../InfoShell"

export const metadata: Metadata = {
  title: "Yordam",
  description: "Online Navbat bo‘yicha ko‘p beriladigan savollar.",
}

const faq = [
  {
    q: "Qanday qilib navbat olaman?",
    a: "Shifokor yoki klinikani toping, “Qabulga yozilish” tugmasini bosing, qabul turi, sana va vaqtni tanlang, so‘ng ma’lumotlaringizni kiritib navbatni tasdiqlang.",
  },
  {
    q: "Navbat uchun to‘lov qilishim kerakmi?",
    a: "Yo‘q. Konsultatsiya narxi ko‘rsatilgan bo‘lsa, to‘lov qabul vaqtida muassasada amalga oshiriladi. Ayrim davlat muassasalarida biriktirilgan aholi uchun qabul bepul.",
  },
  {
    q: "Navbatni qanday bekor qilaman?",
    a: "“Navbatlarim” bo‘limiga o‘ting, kerakli navbat kartasida “Bekor qilish” tugmasini bosing va amalni tasdiqlang.",
  },
  {
    q: "Navbatim muassasaga yuboriladimi?",
    a: "Hozirgi demo versiyada — yo‘q. Navbat faqat sizning brauzeringizda saqlanadi va hech bir muassasa uni qabul qilmaydi. Bu MVP sinov versiyasidir.",
  },
  {
    q: "Tizimga kirish uchun SMS keladimi?",
    a: "Demo rejimda haqiqiy SMS yuborilmaydi. Tasdiqlash kodi sifatida 123456 dan foydalaning.",
  },
  {
    q: "Ma’lumotlarim qayerda saqlanadi?",
    a: "Demo versiyada barcha navbatlar va sevimlilar faqat qurilmangizdagi brauzer xotirasida (localStorage) saqlanadi va serverga yuborilmaydi.",
  },
]

export default function HelpPage() {
  return (
    <InfoShell plain eyebrow="Yordam" title="Ko‘p beriladigan savollar" lead="Javob topa olmasangiz, biz bilan bog‘laning.">
      <div className="space-y-3">
        {faq.map(({ q, a }) => (
          <details
            key={q}
            className="group rounded-3xl bg-white [&_summary::-webkit-details-marker]:hidden"
          >
            <summary className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl px-5 py-4 font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/40 sm:px-6">
              {q}
              <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden />
            </summary>
            <p className="px-5 pb-5 text-[15px] leading-relaxed text-muted-foreground sm:px-6">{a}</p>
          </details>
        ))}
      </div>
      <div className="mt-10">
        <DemoNote />
      </div>
      <p className="mt-6 text-sm text-muted-foreground">
        Boshqa savollar bo‘yicha{" "}
        <Link href="/contact" className="font-semibold text-black underline underline-offset-2">
          aloqa sahifasi
        </Link>{" "}
        orqali murojaat qiling.
      </p>
    </InfoShell>
  )
}
