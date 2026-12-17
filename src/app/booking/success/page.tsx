import type { Metadata } from "next"
import { Suspense } from "react"
import { BookingSuccess, BookingSuccessSkeleton } from "@/components/booking/BookingSuccess"

export const metadata: Metadata = {
  title: "Navbat band qilindi",
  robots: { index: false },
}

export default function BookingSuccessPage() {
  return (
    <div className="container-page max-w-3xl pt-8 pb-10 sm:py-14">
      <Suspense fallback={<BookingSuccessSkeleton />}>
        <BookingSuccess />
      </Suspense>
    </div>
  )
}
