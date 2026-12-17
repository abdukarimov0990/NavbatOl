import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { BookingWizard, BookingWizardSkeleton } from "@/components/booking/BookingWizard"
import { doctors, getDoctorById } from "@/data/doctors"
import { getSpecialtyName } from "@/data/specialties"

export function generateStaticParams() {
  return doctors.map((d) => ({ doctorId: d.id }))
}

export async function generateMetadata({ params }: PageProps<"/booking/[doctorId]">): Promise<Metadata> {
  const { doctorId } = await params
  const doctor = getDoctorById(doctorId)
  if (!doctor) return { title: "Shifokor topilmadi" }
  return {
    title: `Qabulga yozilish — Dr. ${doctor.fullName}`,
    description: `${getSpecialtyName(doctor.specialty)} Dr. ${doctor.fullName} qabuliga online navbat olish.`,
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
