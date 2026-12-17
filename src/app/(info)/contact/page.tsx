import type { Metadata } from "next"
import { Clock, Mail, Phone } from "lucide-react"
import { InfoShell } from "../InfoShell"
import { ContactForm } from "./ContactForm"

export const metadata: Metadata = {
  title: "Aloqa",
  description: "Online Navbat jamoasi bilan bog‘lanish.",
}

const cards = [
  { Icon: Phone, title: "Telefon", value: "+998 71 200 00 00", note: "Demo raqam" },
  { Icon: Mail, title: "Elektron pochta", value: "salom@onlinenavbat.uz", note: "Demo manzil" },
  { Icon: Clock, title: "Ish vaqti", value: "Du–Ju, 09:00 – 18:00", note: "Toshkent vaqti" },
]

export default function ContactPage() {
  return (
    <InfoShell plain
      eyebrow="Aloqa"
      title="Biz bilan bog‘laning"
      lead="Hamkorlik, muassasani ulash yoki platforma bo‘yicha takliflaringizni yuboring."
    >
      <div className="grid gap-3 sm:grid-cols-3">
        {cards.map(({ Icon, title, value, note }) => (
          <div key={title} className="rounded-3xl bg-white p-5">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-secondary text-black">
              <Icon className="size-5" aria-hidden />
            </span>
            <p className="mt-4 text-sm text-muted-foreground">{title}</p>
            <p className="mt-0.5 font-semibold break-words">{value}</p>
            <p className="mt-0.5 text-xs text-faint">{note}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-3xl bg-white p-5 sm:p-8">
        <h2 className="text-xl font-semibold">Xabar yuborish</h2>
        <p className="mt-1 text-sm text-muted-foreground">Demo shakl: xabar hech qayerga yuborilmaydi.</p>
        <ContactForm />
      </div>
    </InfoShell>
  )
}
