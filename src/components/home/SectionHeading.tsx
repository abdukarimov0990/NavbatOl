import Link from "next/link"
import { ChevronRight } from "lucide-react"

/** App-style section title: bold heading on the left, optional "Barchasi" link on the right. */
export function SectionHeading({ id, title, href, linkLabel = "Barchasi" }: { id?: string; title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <h2 id={id} className="text-[26px] leading-tight font-bold tracking-tight lg:text-3xl">
        {title}
      </h2>
      {href && (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-0.5 pb-1 text-[15px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          {linkLabel}
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      )}
    </div>
  )
}
