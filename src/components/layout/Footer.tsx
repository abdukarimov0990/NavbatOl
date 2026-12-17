import Link from "next/link"
import { Mail, MapPin, Phone } from "lucide-react"
import { Logo } from "./Logo"

const columns = [
  {
    title: "Platforma",
    links: [
      { href: "/about", label: "Platforma haqida" },
      { href: "/doctors", label: "Shifokorlar" },
      { href: "/clinics", label: "Klinikalar" },
      { href: "/clinics?ownership=state", label: "Davlat muassasalari" },
    ],
  },
  {
    title: "Foydalanuvchilar uchun",
    links: [
      { href: "/appointments", label: "Navbatlarim" },
      { href: "/favorites", label: "Sevimlilar" },
      { href: "/help", label: "Yordam" },
      { href: "/contact", label: "Aloqa" },
    ],
  },
  {
    title: "Huquqiy ma’lumot",
    links: [
      { href: "/terms", label: "Foydalanish shartlari" },
      { href: "/privacy", label: "Maxfiylik siyosati" },
    ],
  },
]

export function Footer() {
  return (
    <footer className="mt-auto hidden bg-black text-neutral-300 lg:block no-print">
      <div className="container-page pt-14 pb-12">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_2fr]">
          <div className="max-w-sm">
            <Logo inverted />
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              O‘zbekiston bo‘ylab shifokorlar, klinikalar, sartaroshxonalar va go‘zallik salonlariga online navbat olish platformasi.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm">
              <li className="flex items-center gap-2.5">
                <Phone className="size-4 text-slate-500" aria-hidden /> +998 71 200 00 00 (demo)
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="size-4 text-slate-500" aria-hidden /> salom@onlinenavbat.uz (demo)
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="size-4 text-slate-500" aria-hidden /> Toshkent, O‘zbekiston
              </li>
            </ul>
          </div>
          <div className="grid gap-8 sm:grid-cols-3">
            {columns.map((col) => (
              <div key={col.title}>
                <h3 className="text-sm font-semibold text-white">{col.title}</h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-slate-400 transition-colors hover:text-white">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Online Navbat. MVP demo versiyasi.</p>
          <p className="max-w-xl sm:text-right">
            Saytdagi barcha shifokorlar, muassasalar, sharhlar va jadval namunaviy (demo) ma’lumotlardir. Navbatlar
            haqiqiy muassasalarga yuborilmaydi.
          </p>
        </div>
      </div>
    </footer>
  )
}
