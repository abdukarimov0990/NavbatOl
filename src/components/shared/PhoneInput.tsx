"use client"

import { forwardRef } from "react"
import { formatLocalPhone } from "@/lib/validations"
import { cn } from "@/lib/utils"

type PhoneInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> & {
  invalid?: boolean
}

/**
 * Uzbekistan phone input with a fixed +998 prefix. Formats the 9 local digits
 * as "90 123 45 67" while typing. Works with react-hook-form's register().
 */
export const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(function PhoneInput(
  { className, invalid, onChange, ...props },
  ref,
) {
  return (
    <div
      className={cn(
        "flex h-11 w-full items-center overflow-hidden rounded-xl border bg-white transition focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/25",
        invalid ? "border-error ring-3 ring-error/15" : "border-input",
        className,
      )}
    >
      <span className="flex h-full items-center border-r bg-secondary/70 px-3 text-sm font-medium text-slate-600 select-none">
        +998
      </span>
      <input
        ref={ref}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder="90 123 45 67"
        aria-invalid={invalid || undefined}
        className="h-full min-w-0 flex-1 bg-transparent px-3 text-base tracking-wide outline-none placeholder:text-faint md:text-sm"
        {...props}
        onChange={(e) => {
          e.target.value = formatLocalPhone(e.target.value)
          onChange?.(e)
        }}
      />
    </div>
  )
})
