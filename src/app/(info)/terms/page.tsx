import type { Metadata } from "next"
import { DemoNote, InfoShell, Prose } from "../InfoShell"

export const metadata: Metadata = { title: "Foydalanish shartlari" }

export default function TermsPage() {
  return (
    <InfoShell eyebrow="Foydalanish shartlari" title="Foydalanish shartlari" lead="Oxirgi yangilanish: 2026-yil dekabr (demo matn).">
      <DemoNote />
      <div className="mt-10">
        <Prose>
          <section>
            <h2>1. Umumiy qoidalar</h2>
            <p>
              Online Navbat platformasidan foydalanish orqali siz ushbu shartlarga rozilik bildirasiz. Platforma tibbiy
              maslahat bermaydi va shifokor ko‘rigini almashtirmaydi.
            </p>
          </section>
          <section>
            <h2>2. Demo versiya</h2>
            <ul>
              <li>Saytdagi barcha shifokorlar, muassasalar va sharhlar namunaviy (to‘qima) ma’lumotlardir.</li>
              <li>Band qilingan navbatlar haqiqiy muassasalarga yuborilmaydi va tasdiqlanmaydi.</li>
              <li>Tizimga kirish simulyatsiya qilinadi, SMS yuborilmaydi.</li>
            </ul>
          </section>
          <section>
            <h2>3. Foydalanuvchi majburiyatlari</h2>
            <p>
              Foydalanuvchi o‘zi haqida to‘g‘ri ma’lumot kiritishi va boshqa shaxslar nomidan navbat olmasligi lozim.
              Shoshilinch holatlarda 103 tez tibbiy yordam xizmatiga murojaat qiling.
            </p>
          </section>
          <section>
            <h2>4. Javobgarlikni cheklash</h2>
            <p>
              Platforma ma’lumotlarning to‘liqligi va dolzarbligi uchun kafolat bermaydi. Davolash bo‘yicha qarorlar
              faqat malakali shifokor bilan maslahatlashgan holda qabul qilinadi.
            </p>
          </section>
        </Prose>
      </div>
    </InfoShell>
  )
}
