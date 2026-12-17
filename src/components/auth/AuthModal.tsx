"use client"

import { useEffect, useRef, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { AnimatePresence, motion } from "motion/react"
import { ArrowLeft, CircleCheck, Info, Loader2, Smartphone } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { DEMO_OTP, useAuth } from "@/hooks/useAuth"
import { simulateRequest } from "@/lib/mock-booking"
import { formatLocalPhone, loginPhoneSchema } from "@/lib/validations"
import { cn, formatPhone } from "@/lib/utils"
import { PhoneInput } from "@/components/shared/PhoneInput"

type Step = "phone" | "otp" | "success"

export function AuthModal() {
  const open = useAuth((s) => s.modalOpen)
  const setOpen = useAuth((s) => s.setModalOpen)
  const login = useAuth((s) => s.login)
  const [step, setStep] = useState<Step>("phone")
  const [phone, setPhone] = useState("")

  function onOpenChange(next: boolean) {
    setOpen(next)
    if (!next) setTimeout(() => setStep("phone"), 200)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-auto bottom-0 max-w-full translate-y-0 gap-0 overflow-hidden rounded-t-[28px] rounded-b-none p-0 pb-[env(safe-area-inset-bottom)] sm:top-1/2 sm:bottom-auto sm:max-w-[420px] sm:-translate-y-1/2 sm:rounded-3xl sm:pb-0">
        <div className="p-6 sm:p-7">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.18 }}
            >
              {step === "phone" && (
                <PhoneStep
                  defaultPhone={phone}
                  onSubmit={(p) => {
                    setPhone(p)
                    setStep("otp")
                  }}
                />
              )}
              {step === "otp" && (
                <OtpStep
                  phone={phone}
                  onBack={() => setStep("phone")}
                  onVerified={() => setStep("success")}
                />
              )}
              {step === "success" && (
                <div className="flex flex-col items-center py-4 text-center">
                  <div className="flex size-16 items-center justify-center rounded-full bg-mint text-black">
                    <CircleCheck className="size-7" aria-hidden />
                  </div>
                  <DialogTitle className="mt-4 text-xl font-semibold">Xush kelibsiz!</DialogTitle>
                  <DialogDescription className="mt-1.5 text-muted-foreground">
                    Siz {formatPhone(`+998${phone}`)} raqami bilan tizimga kirdingiz.
                  </DialogDescription>
                  <Button
                    className="mt-6 w-full"
                    size="lg"
                    onClick={() => {
                      login(`+998${phone}`)
                      toast.success("Tizimga kirdingiz")
                      setTimeout(() => setStep("phone"), 200)
                    }}
                  >
                    Davom etish
                  </Button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="flex items-start gap-2 bg-secondary px-6 py-3.5 text-xs text-muted-foreground sm:px-7">
          <Info className="mt-px size-3.5 shrink-0" aria-hidden />
          <p>
            Demo rejim: haqiqiy SMS yuborilmaydi. Tasdiqlash kodi — <b className="text-foreground">{DEMO_OTP}</b>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function PhoneStep({ defaultPhone, onSubmit }: { defaultPhone: string; onSubmit: (phone: string) => void }) {
  const form = useForm<{ phone: string }, unknown, { phone: string }>({
    resolver: zodResolver(loginPhoneSchema),
    defaultValues: { phone: formatLocalPhone(defaultPhone) },
  })

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(async (v) => {
        await simulateRequest(700)
        onSubmit(v.phone)
      })}
    >
      <div className="flex size-12 items-center justify-center rounded-2xl bg-mint text-black">
        <Smartphone className="size-6" aria-hidden />
      </div>
      <DialogTitle className="mt-5 text-xl font-semibold">Tizimga kirish</DialogTitle>
      <DialogDescription className="mt-1.5 text-muted-foreground">
        Telefon raqamingizni kiriting — biz tasdiqlash kodini yuboramiz.
      </DialogDescription>

      <label htmlFor="login-phone" className="mt-6 mb-2 block text-sm font-medium">
        Telefon raqami
      </label>
      <PhoneInput
        id="login-phone"
        autoFocus
        className="h-12 rounded-2xl"
        invalid={!!form.formState.errors.phone}
        {...form.register("phone")}
      />
      {form.formState.errors.phone && (
        <p className="mt-1.5 text-sm text-error" role="alert">
          {form.formState.errors.phone.message}
        </p>
      )}

      <Button type="submit" size="lg" className="mt-6 w-full" disabled={form.formState.isSubmitting}>
        {form.formState.isSubmitting && <Loader2 className="animate-spin" aria-hidden />}
        Kod olish
      </Button>
    </form>
  )
}

function OtpStep({ phone, onBack, onVerified }: { phone: string; onBack: () => void; onVerified: () => void }) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""))
  const [error, setError] = useState<string | null>(null)
  const [verifying, setVerifying] = useState(false)
  const [seconds, setSeconds] = useState(59)
  const refs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    refs.current[0]?.focus()
  }, [])

  useEffect(() => {
    if (seconds <= 0) return
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(id)
  }, [seconds])

  async function verify(code: string) {
    if (!/^\d{6}$/.test(code)) {
      setError("6 xonali kodni to‘liq kiriting")
      return
    }
    setVerifying(true)
    setError(null)
    await simulateRequest(700)
    setVerifying(false)
    if (code === DEMO_OTP) onVerified()
    else {
      setError("Kod noto‘g‘ri. Demo kod: 123456")
      setDigits(Array(6).fill(""))
      refs.current[0]?.focus()
    }
  }

  function setAt(index: number, value: string) {
    const clean = value.replace(/\D/g, "")
    if (clean.length > 1) {
      // Paste of the full code
      const next = clean.slice(0, 6).split("")
      const filled = [...next, ...Array(6 - next.length).fill("")]
      setDigits(filled)
      refs.current[Math.min(next.length, 5)]?.focus()
      if (next.length === 6) void verify(next.join(""))
      return
    }
    const next = [...digits]
    next[index] = clean
    setDigits(next)
    setError(null)
    if (clean && index < 5) refs.current[index + 1]?.focus()
    if (next.every(Boolean)) void verify(next.join(""))
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        void verify(digits.join(""))
      }}
    >
      <button
        type="button"
        onClick={onBack}
        className="-ml-1 inline-flex items-center gap-1 rounded-md px-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden /> Orqaga
      </button>
      <DialogTitle className="mt-4 text-xl font-semibold">Kodni kiriting</DialogTitle>
      <DialogDescription className="mt-1.5 text-muted-foreground">
        <span className="font-medium text-foreground">{formatPhone(`+998${phone}`)}</span> raqamiga 6 xonali kod
        yuborildi (demo).
      </DialogDescription>

      <fieldset className="mt-6">
        <legend className="sr-only">Tasdiqlash kodi</legend>
        <div className="flex justify-between gap-2">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                refs.current[i] = el
              }}
              value={d}
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              aria-label={`${i + 1}-raqam`}
              maxLength={i === 0 ? 6 : 1}
              onChange={(e) => setAt(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus()
                if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus()
                if (e.key === "ArrowRight" && i < 5) refs.current[i + 1]?.focus()
              }}
              className={cn(
                "h-14 w-full min-w-0 rounded-2xl border bg-white text-center text-xl font-semibold transition outline-none focus:border-black focus:ring-3 focus:ring-black/10",
                error ? "border-error" : "border-input",
              )}
            />
          ))}
        </div>
      </fieldset>
      {error && (
        <p className="mt-2 text-sm text-error" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" className="mt-6 w-full" disabled={verifying}>
        {verifying && <Loader2 className="animate-spin" aria-hidden />}
        Tasdiqlash
      </Button>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        {seconds > 0 ? (
          <>Kodni qayta yuborish: 0:{seconds.toString().padStart(2, "0")}</>
        ) : (
          <button
            type="button"
            className="font-semibold text-black underline-offset-2 hover:underline"
            onClick={() => {
              setSeconds(59)
              toast("Kod qayta yuborildi (demo)", { description: `Demo kod: ${DEMO_OTP}` })
            }}
          >
            Kodni qayta yuborish
          </button>
        )}
      </p>
    </form>
  )
}
