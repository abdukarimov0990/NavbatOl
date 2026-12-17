import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export function DoctorCardSkeleton({ layout = "grid" }: { layout?: "grid" | "list" }) {
  return (
    <div className={cn("rounded-2xl border bg-white p-5", layout === "list" && "md:flex md:gap-6")}>
      <div className="flex gap-4">
        <Skeleton className="size-16 rounded-2xl" />
        <div className="flex-1 space-y-2 pt-1">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3.5 w-1/2" />
          <Skeleton className="h-3.5 w-2/3" />
        </div>
      </div>
      <div className="mt-5 space-y-2.5">
        <Skeleton className="h-3.5 w-5/6" />
        <Skeleton className="h-3.5 w-2/3" />
      </div>
      <div className="mt-5 flex items-center justify-between border-t pt-4">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-10 w-36 rounded-xl" />
      </div>
    </div>
  )
}

export function ClinicCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border bg-white">
      <Skeleton className="aspect-[16/9] w-full rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-3.5 w-1/2" />
        <Skeleton className="h-3.5 w-3/4" />
        <div className="flex gap-2 pt-1">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
        <div className="flex gap-2 pt-3">
          <Skeleton className="h-10 flex-1 rounded-xl" />
          <Skeleton className="h-10 flex-1 rounded-xl" />
        </div>
      </div>
    </div>
  )
}

export function CardGridSkeleton({
  count = 6,
  kind = "doctor",
  className,
}: {
  count?: number
  kind?: "doctor" | "clinic"
  className?: string
}) {
  return (
    <div className={cn("grid gap-5 sm:grid-cols-2 xl:grid-cols-3", className)} aria-busy="true" aria-live="polite">
      <span className="sr-only">Yuklanmoqda…</span>
      {Array.from({ length: count }, (_, i) =>
        kind === "doctor" ? <DoctorCardSkeleton key={i} /> : <ClinicCardSkeleton key={i} />,
      )}
    </div>
  )
}

export function PageSkeleton() {
  return (
    <div className="container-page py-10">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="mt-3 h-4 w-96 max-w-full" />
      <CardGridSkeleton className="mt-8" />
    </div>
  )
}

/** App-style detail screen placeholder: top bar, large photo, title lines, a section card. */
export function DetailSkeleton() {
  return (
    <div className="container-page max-w-5xl py-4 lg:py-10" aria-busy="true">
      <span className="sr-only">Yuklanmoqda…</span>
      <div className="rounded-3xl bg-white p-4 sm:p-5">
        <Skeleton className="aspect-[4/3] w-full rounded-3xl lg:aspect-[21/9]" />
        <Skeleton className="mt-5 h-8 w-2/3" />
        <Skeleton className="mt-3 h-4 w-1/3" />
        <Skeleton className="mt-4 h-6 w-40 rounded-lg" />
        <Skeleton className="mt-6 h-14 w-full rounded-full" />
      </div>
      <div className="mt-3 space-y-3 rounded-3xl bg-white p-5">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
    </div>
  )
}
