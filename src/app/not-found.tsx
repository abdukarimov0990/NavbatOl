import Link from "next/link"
import { SearchX } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-10">
     <div className="flex w-full max-w-lg flex-col items-center rounded-3xl bg-white px-6 py-12 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-mint text-black">
        <SearchX className="size-8" aria-hidden />
      </div>
      <p className="mt-6 text-sm font-semibold tracking-wider text-muted-foreground">404</p>
      <h1 className="mt-2 text-[26px] font-bold sm:text-3xl">Sahifa topilmadi</h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        Siz qidirgan sahifa mavjud emas yoki ko‘chirilgan. Quyidagi bo‘limlardan birini tanlang.
      </p>
      <div className="mt-8 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center">
        <Link href="/" className={buttonVariants({ size: "lg" })}>
          Bosh sahifa
        </Link>
        <Link href="/doctors" className={buttonVariants({ variant: "outline", size: "lg" })}>
          Shifokorlar
        </Link>
        <Link href="/clinics" className={buttonVariants({ variant: "outline", size: "lg" })}>
          Klinikalar
        </Link>
      </div>
     </div>
    </div>
  )
}
