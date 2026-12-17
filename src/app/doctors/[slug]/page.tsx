import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { DoctorProfile } from "@/components/doctors/DoctorProfile"
import { doctors, getDoctorBySlug, providerName } from "@/data/doctors"
import { getSpecialtyName } from "@/data/specialties"
import { getClinicById } from "@/data/clinics"

export function generateStaticParams() {
  return doctors.map((d) => ({ slug: d.slug }))
}

export async function generateMetadata({ params }: PageProps<"/doctors/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const doctor = getDoctorBySlug(slug)
  if (!doctor) return { title: "Mutaxassis topilmadi" }
  const clinic = getClinicById(doctor.clinicId)
  const specialty = getSpecialtyName(doctor.specialty)
  return {
    title: `${providerName(doctor)} — ${specialty}`,
    description: `${specialty}, ${doctor.experience} yillik tajriba${clinic ? `, ${clinic.name}` : ""}. Reyting ${doctor.rating}. Online navbat oling.`,
    openGraph: { images: [doctor.photo] },
  }
}

export default async function DoctorPage({ params }: PageProps<"/doctors/[slug]">) {
  const { slug } = await params
  const doctor = getDoctorBySlug(slug)
  if (!doctor) notFound()
  return <DoctorProfile doctor={doctor} />
}
