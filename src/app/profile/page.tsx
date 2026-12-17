import type { Metadata } from "next"
import { ProfileView } from "@/components/profile/ProfileView"

export const metadata: Metadata = {
  title: "Profil",
  description: "Hisobingiz, navbatlaringiz va platforma haqida ma’lumot.",
  robots: { index: false },
}

export default function ProfilePage() {
  return (
    <div className="container-page max-w-2xl pt-5 pb-10 sm:pt-8 lg:pt-10">
      <h1 className="mb-5 text-[26px] font-bold sm:text-3xl">Profil</h1>
      <ProfileView />
    </div>
  )
}
