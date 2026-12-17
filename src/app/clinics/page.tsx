import type { Metadata } from "next"
import { Suspense } from "react"
import { ClinicsDirectory } from "@/components/clinics/ClinicsDirectory"
import { Skeleton } from "@/components/ui/skeleton"
import { CardGridSkeleton } from "@/components/shared/LoadingSkeleton"

export const metadata: Metadata = {
  title: "Klinikalar va tibbiyot muassasalari",
  description:
    "Xususiy klinikalar, davlat poliklinikalari, shifoxonalar, laboratoriyalar va diagnostika markazlari. Manzil, ish vaqti va bo‘sh navbatlar.",
}

function DirectorySkeleton() {
  return (
    <div className="container-page py-8 lg:py-10" aria-busy="true">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="mt-3 h-8 w-80 max-w-full" />
      <Skeleton className="mt-3 h-4 w-[28rem] max-w-full" />
      <div className="mt-6 flex gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-9 w-24 rounded-full" />
        ))}
      </div>
      <div className="mt-6 grid gap-8 lg:grid-cols-[272px_1fr]">
        <Skeleton className="hidden h-[560px] rounded-2xl lg:block" />
        <div>
          <Skeleton className="h-11 w-full rounded-xl" />
          <CardGridSkeleton count={6} kind="clinic" className="mt-10" />
        </div>
      </div>
    </div>
  )
}

export default function ClinicsPage() {
  return (
    <Suspense fallback={<DirectorySkeleton />}>
      <ClinicsDirectory />
    </Suspense>
  )
}
