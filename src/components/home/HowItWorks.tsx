import { CalendarClock, CircleCheck, Search } from "lucide-react"
import { SectionHeading } from "./SectionHeading"

const steps = [
  { Icon: Search, title: "Mutaxassis yoki muassasani toping", text: "Mutaxassislik, ism yoki hudud bo‘yicha qidiring." },
  { Icon: CalendarClock, title: "Qulay vaqtni tanlang", text: "Bo‘sh kun va soatlar darhol ko‘rinadi." },
  { Icon: CircleCheck, title: "Navbatingizni tasdiqlang", text: "Ma’lumotlarni kiriting — navbat band qilinadi." },
]

export function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="mt-8 lg:mt-14">
      <SectionHeading id="how-title" title="Qanday ishlaydi" />
      <ol className="grid gap-3 sm:grid-cols-3 lg:gap-5">
        {steps.map(({ Icon, title, text }, i) => (
          <li key={title} className="flex items-start gap-4 rounded-3xl bg-white p-5">
            <span className="relative flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary">
              <Icon className="size-6" strokeWidth={1.75} aria-hidden />
              <span className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-black text-[11px] font-semibold text-white">
                {i + 1}
              </span>
            </span>
            <div>
              <h3 className="text-[16px] leading-snug font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
