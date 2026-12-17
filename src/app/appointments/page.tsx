import type { Metadata } from "next"
import { AppointmentsView } from "@/components/appointments/AppointmentsView"

export const metadata: Metadata = {
  title: "Navbatlarim",
  description: "Band qilingan navbatlaringizni ko‘ring, chop eting yoki bekor qiling.",
  robots: { index: false },
}

export default function AppointmentsPage() {
  return (
    <div className="container-page pt-5 pb-10 sm:pt-8 lg:pt-10">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[26px] font-bold sm:text-3xl">Navbatlarim</h1>
          <p className="mt-1 text-[15px] text-muted-foreground">Band qilingan qabullaringizni shu yerda boshqaring.</p>
        </div>
      </div>
      <AppointmentsView />
    </div>
  )
}
