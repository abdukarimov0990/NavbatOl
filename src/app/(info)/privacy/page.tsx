import type { Metadata } from "next"
import { DemoNote, InfoShell, Prose } from "../InfoShell"

export const metadata: Metadata = { title: "Maxfiylik siyosati" }

export default function PrivacyPage() {
  return (
    <InfoShell eyebrow="Maxfiylik siyosati" title="Maxfiylik siyosati" lead="Shaxsiy ma’lumotlaringizga qanday munosabatda bo‘lamiz (demo matn).">
      <DemoNote />
      <div className="mt-10">
        <Prose>
          <section>
            <h2>Qanday ma’lumotlar to‘planadi</h2>
            <p>
              Navbat olishda ism, familiya, telefon raqami va ixtiyoriy ravishda tug‘ilgan sana hamda izoh kiritiladi.
            </p>
          </section>
          <section>
            <h2>Ma’lumotlar qayerda saqlanadi</h2>
            <ul>
              <li>Demo versiyada barcha ma’lumotlar faqat sizning brauzeringizda (localStorage) saqlanadi.</li>
              <li>Ma’lumotlar serverga, muassasalarga yoki uchinchi shaxslarga uzatilmaydi.</li>
              <li>Brauzer xotirasini tozalash orqali barcha ma’lumotlarni o‘chirishingiz mumkin.</li>
            </ul>
          </section>
          <section>
            <h2>Kelajakdagi versiyalar</h2>
            <p>
              Platforma haqiqiy muassasalar bilan ishlay boshlaganda, shaxsiy ma’lumotlar O‘zbekiston Respublikasining
              “Shaxsga doir ma’lumotlar to‘g‘risida”gi qonuni talablariga muvofiq qayta ishlanadi va ushbu siyosat
              yangilanadi.
            </p>
          </section>
        </Prose>
      </div>
    </InfoShell>
  )
}
