import Link from "next/link"
import { cn } from "@/lib/utils"

/** Black pill wordmark: "navbat ol" in lowercase, with the dotted "n". */
export function Wordmark({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex h-10 items-center rounded-2xl px-3.5 font-heading text-[22px] leading-none font-bold tracking-[-0.03em] select-none",
        inverted ? "bg-white text-black" : "bg-black text-white",
        className,
      )}
    >
      <span className="relative">
        n
        <span
          aria-hidden
          className={cn("absolute -top-[3px] left-[1px] size-[5px] rounded-full", inverted ? "bg-black" : "bg-white")}
        />
      </span>
      avbat ol
    </span>
  )
}

export function Logo({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <Link
      href="/"
      className={cn("inline-flex rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/30", className)}
      aria-label="Navbat ol — bosh sahifa"
    >
      <Wordmark inverted={inverted} />
    </Link>
  )
}
