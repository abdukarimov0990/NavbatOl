import type { Metadata } from "next"
import { FavoritesView } from "@/components/favorites/FavoritesView"

export const metadata: Metadata = {
  title: "Sevimlilar",
  description: "Saqlangan shifokorlar va klinikalar.",
  robots: { index: false },
}

export default function FavoritesPage() {
  return (
    <div className="container-page pt-5 pb-10 sm:pt-8 lg:pt-10">
      <h1 className="text-[26px] font-bold sm:text-3xl">Sevimlilar</h1>
      <p className="mt-1 text-[15px] text-muted-foreground">Saqlangan shifokorlar va tibbiyot muassasalari.</p>
      <FavoritesView />
    </div>
  )
}
