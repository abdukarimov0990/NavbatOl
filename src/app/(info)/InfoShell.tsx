import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { AppTopBar } from "@/components/layout/AppTopBar"

/** Shared layout for static informational pages: app top bar on mobile, white card content. */
export function InfoShell({
  eyebrow,
  title,
  lead,
  plain,
  children,
}: {
  eyebrow: string
  title: string
  lead?: string
  /** Render children directly on the page background (they bring their own cards) */
  plain?: boolean
  children: React.ReactNode
}) {
  return (
    <div>
      <AppTopBar title={eyebrow} fallbackHref="/profile" />
      <div className="container-page max-w-4xl pt-5 pb-12 lg:pt-10">
        <nav aria-label="Breadcrumb" className="hidden items-center gap-1 text-sm text-muted-foreground lg:flex">
          <Link href="/" className="hover:text-foreground">
            Bosh sahifa
          </Link>
          <ChevronRight className="size-3.5" aria-hidden />
          <span className="text-foreground">{eyebrow}</span>
        </nav>
        <h2 className="text-[26px] leading-tight font-bold sm:text-3xl lg:mt-4 lg:text-4xl">{title}</h2>
        {lead && <p className="mt-2 max-w-2xl text-[15px] text-muted-foreground sm:text-lg">{lead}</p>}
        {plain ? <div className="mt-6">{children}</div> : <div className="mt-6 rounded-3xl bg-white p-5 sm:p-8">{children}</div>}
      </div>
    </div>
  )
}

export function Prose({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-8 text-[15px] leading-relaxed text-neutral-700 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_ul]:space-y-1.5">
      {children}
    </div>
  )
}

export function DemoNote() {
  return (
    <p className="rounded-2xl bg-warning-soft px-4 py-3 text-sm text-amber-800">
      Online Navbat hozirda MVP (demo) bosqichida. Saytdagi shifokorlar, muassasalar, sharhlar va jadvallar namunaviy
      ma’lumotlardir; band qilingan navbatlar haqiqiy muassasalarga yuborilmaydi.
    </p>
  )
}
