"use client"

import Image, { type ImageProps } from "next/image"
import { useState } from "react"
import { ImageOff } from "lucide-react"
import { cn, initials } from "@/lib/utils"

type SafeImageProps = Omit<ImageProps, "onError"> & {
  /** Name used to render initials when the image fails to load */
  fallbackName?: string
  fallbackClassName?: string
}

/** next/image with a graceful fallback (initials or icon) when the source fails. */
export function SafeImage({ fallbackName, fallbackClassName, className, alt, ...props }: SafeImageProps) {
  const [failed, setFailed] = useState(false)

  if (failed || !props.src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "flex size-full items-center justify-center bg-gradient-to-br from-brand-50 to-brand-100 text-primary",
          props.fill && "absolute inset-0",
          fallbackClassName,
        )}
      >
        {fallbackName ? (
          <span className="font-heading text-lg font-semibold">{initials(fallbackName)}</span>
        ) : (
          <ImageOff className="size-6 opacity-60" aria-hidden />
        )}
      </div>
    )
  }

  return <Image {...props} alt={alt} className={className} onError={() => setFailed(true)} />
}
