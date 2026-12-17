import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { BookingWizard, BookingWizardSkeleton } from "@/components/booking/BookingWizard"
import { doctors, getDoctorById, providerName } from "@/data/doctors"
import { getSpecialtyName } from "@/data/specialties"

export function generateStaticParams() {
  return doctors.map((d) => ({ doctorId: d.id }))
}

export async function generateMetadata({ params }: PageProps<"/booking/[doctorId]">): Promise<Metadata> {
  const { doctorId } = await params
  const doctor = getDoctorById(doctorId)
  if (!doctor) return { title: "Mutaxassis topilmadi" }
  return {
    title: `Qabulga yozilish — ${providerName(doctor)}`,
    description: `${getSpecialtyName(doctor.specialty)} ${providerName(doctor)} qabuliga online navbat olish.`,
    robots: { index: false },
  }
}

export default async function BookingPage({ params }: PageProps<"/booking/[doctorId]">) {
  const { doctorId } = await params
  const doctor = getDoctorById(doctorId)
  if (!doctor) notFound()

  return (
    <Suspense fallback={<BookingWizardSkeleton />}>
      <BookingWizard doctor={doctor} />
    </Suspense>
  )
}
