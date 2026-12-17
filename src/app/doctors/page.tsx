import type { Metadata } from "next"
import { Suspense } from "react"
import { DoctorsDirectory } from "@/components/doctors/DoctorsDirectory"
import { Skeleton } from "@/components/ui/skeleton"
import { CardGridSkeleton } from "@/components/shared/LoadingSkeleton"

export const metadata: Metadata = {
  title: "Shifokorlar",
  description:
    "Toshkent va viloyatlardagi shifokorlarni mutaxassislik, hudud, narx va reyting bo‘yicha toping hamda online navbat oling.",
}

function DirectorySkeleton() {
  return (
    <div className="container-page pt-6 pb-16 lg:pt-10">
      <Skeleton className="h-4 w-36" />
      <Skeleton className="mt-3 h-9 w-56" />
      <Skeleton className="mt-3 h-4 w-full max-w-xl" />
      <div className="mt-6 grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
        <Skeleton className="hidden h-[640px] rounded-2xl lg:block" />
        <div>
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="mt-4 h-5 w-40" />
          <CardGridSkeleton className="mt-5" />
        </div>
      </div>
    </div>
  )
}

export default function DoctorsPage() {
  return (
    <Suspense fallback={<DirectorySkeleton />}>
      <DoctorsDirectory />
    </Suspense>
  )
}
