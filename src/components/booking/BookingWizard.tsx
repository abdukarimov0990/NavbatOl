"use client"

import { providerName, getDoctorCategory } from "@/data/doctors"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { AnimatePresence, motion } from "motion/react"
import {
  ArrowRight,
  CalendarDays,
  CalendarX2,
  Check,
  ChevronLeft,
  Info,
  Loader2,
  MapPin,
  TriangleAlert,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { PhoneInput } from "@/components/shared/PhoneInput"
import { RatingPill } from "@/components/shared/Rating"
import { SafeImage } from "@/components/shared/SafeImage"
import { MonthCalendar } from "./MonthCalendar"
import { TimeSlotSelector } from "./TimeSlotSelector"
import { BookingSummary, appointmentTypeIcon } from "./BookingSummary"
import { getAppointmentTypeMeta } from "@/data/appointments"
import { getClinicById } from "@/data/clinics"
import { getSpecialtyName } from "@/data/specialties"
import { useAppointments } from "@/hooks/useAppointments"
import { useAuth } from "@/hooks/useAuth"
import { useNow } from "@/hooks/useToday"
import { createMockAppointment, simulateRequest } from "@/lib/mock-booking"
import { addDays } from "date-fns"
import { SCHEDULE_DAYS, formatLongDate, formatRelativeDay, getSlots, isoToOffset, toISODate } from "@/lib/schedule"
import { formatLocalPhone, patientSchema, type PatientFormInput, type PatientFormValues } from "@/lib/validations"
import { cn, formatConsultPrice } from "@/lib/utils"
import type { AppointmentType, Doctor } from "@/types"

const STEPS = ["Qabul kunlari", "Ma’lumotlaringiz", "Tasdiqlash"] as const

type SelectedDate = { iso: string; offset: number }

export function BookingWizard({ doctor }: { doctor: Doctor }) {
  const clinic = getClinicById(doctor.clinicId)!
  const router = useRouter()
  const searchParams = useSearchParams()
  const now = useNow()
  const add = useAppointments((s) => s.add)
  const bookedKey = useAppointments((s) =>
    s.items
      .filter((a) => a.doctorId === doctor.id && a.status !== "cancelled")
      .map((a) => `${a.date} ${a.time}`)
      .join("|"),
  )
  const user = useAuth((s) => s.user)
  const openLogin = useAuth((s) => s.openLogin)

  const [initialized, setInitialized] = useState(false)
  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState(1)
  const [type, setType] = useState<AppointmentType>(doctor.appointmentTypes[0])
  const [date, setDate] = useState<SelectedDate | null>(null)
  const [time, setTime] = useState<string | null>(null)
  const [patient, setPatient] = useState<PatientFormValues | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const form = useForm<PatientFormInput, unknown, PatientFormValues>({
    resolver: zodResolver(patientSchema),
    defaultValues: { firstName: "", lastName: "", phone: "", birthDate: "", note: "" },
    mode: "onTouched",
  })
  const noteValue = useWatch({ control: form.control, name: "note" })

  const bookedTimesFor = (iso: string) =>
    bookedKey
      .split("|")
      .filter((k) => k.startsWith(`${iso} `))
      .map((k) => k.slice(iso.length + 1))

  // Apply ?type=&date=&time= once the client knows "today" (adjusting state during render).
  if (now && !initialized) {
    setInitialized(true)
    const qType = searchParams.get("type") as AppointmentType | null
    const qDate = searchParams.get("date")
    const qTime = searchParams.get("time")
    const initType = qType && doctor.appointmentTypes.includes(qType) ? qType : type
    let initDate: SelectedDate | null = null
    if (qDate && /^\d{4}-\d{2}-\d{2}$/.test(qDate)) {
      const offset = isoToOffset(qDate, now)
      if (
        offset >= 0 &&
        offset < SCHEDULE_DAYS &&
        getSlots(doctor, offset, { now, myBookedTimes: bookedTimesFor(qDate) }).some((s) => s.available)
      ) {
        initDate = { iso: qDate, offset }
      }
    }
    // Without a valid date, preselect the first day that still has free slots
    if (!initDate) {
      for (let offset = 0; offset < SCHEDULE_DAYS; offset++) {
        const iso = toISODate(addDays(now, offset))
        if (getSlots(doctor, offset, { now, myBookedTimes: bookedTimesFor(iso) }).some((s) => s.available)) {
          initDate = { iso, offset }
          break
        }
      }
    }
    let initTime: string | null = null
    if (initDate && qTime && initDate.iso === qDate) {
      const slot = getSlots(doctor, initDate.offset, { now, myBookedTimes: bookedTimesFor(initDate.iso) }).find(
        (s) => s.time === qTime,
      )
      if (slot?.available) initTime = qTime
    }
    setType(initType)
    setDate(initDate)
    setTime(initTime)
    if (initType && initDate && initTime) setStep(1)
    if (qDate && initDate?.iso !== qDate)
      toast("Tanlangan sana mavjud emas", { description: "Eng yaqin bo‘sh kun tanlandi." })
    else if (qTime && !initTime) toast("Tanlangan vaqt band", { description: "Iltimos, boshqa bo‘sh vaqtni tanlang." })
  }

  // Prefill phone from the demo account
  useEffect(() => {
    if (user && !form.getValues("phone")) {
      form.setValue("phone", formatLocalPhone(user.phone.replace(/^\+?998/, "")))
    }
  }, [user, form])

  const working = !!date && doctor.availableDays.includes(date.offset)
  const slots = date ? getSlots(doctor, date.offset, { now, myBookedTimes: bookedTimesFor(date.iso) }) : []
  const hasFree = slots.some((s) => s.available)
  const timeValid = !!time && slots.some((s) => s.time === time && s.available)
  const timeLost = !!time && !!date && !!now && !timeValid
  const scheduleDone = !!type && !!date && timeValid

  function move(target: number) {
    setDirection(target > step ? 1 : -1)
    setStep(target)
    if (typeof window !== "undefined" && window.scrollY > 120) window.scrollTo({ top: 0, behavior: "smooth" })
  }

  function back() {
    if (step > 0) return move(step - 1)
    if (window.history.length > 1) router.back()
    else router.push(`/doctors/${doctor.slug}`)
  }

  async function confirm() {
    if (submitting) return
    if (!scheduleDone || !date || !time || !patient) {
      move(!scheduleDone ? 0 : 1)
      toast.error("Ma’lumotlar to‘liq emas", { description: "Iltimos, barcha bosqichlarni to‘ldiring." })
      return
    }
    setSubmitting(true)
    await simulateRequest(1000)
    const appointment = createMockAppointment({ doctor, type, date: date.iso, time, patient })
    add(appointment)
    toast.success("Navbat band qilindi", { description: `${formatLongDate(date.iso)}, ${time}` })
    router.push(`/booking/success?id=${appointment.id}`)
  }

  if (!now) return <BookingWizardSkeleton />

  const primaryAction =
    step === 0 ? (
      <Button size="lg" className="w-full" disabled={!scheduleDone} onClick={() => move(1)}>
        <CalendarDays className="size-5" aria-hidden />
        Navbat olish
      </Button>
    ) : step === 1 ? (
      <Button size="lg" className="w-full" type="submit" form="patient-form">
        Davom etish
        <ArrowRight className="size-5" aria-hidden />
      </Button>
    ) : (
      <Button size="lg" className="w-full" onClick={confirm} disabled={submitting || timeLost}>
        {submitting ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Check className="size-5" aria-hidden />}
        {submitting ? "Band qilinmoqda…" : "Navbatni tasdiqlash"}
      </Button>
    )

  return (
    <div className="pb-32 lg:pb-16">
      {/* Mobile top bar (app style) */}
      <div className="sticky top-0 z-40 bg-white lg:hidden">
        <div className="flex h-16 items-center gap-3 px-3">
          <button
            type="button"
            aria-label="Orqaga"
            onClick={back}
            className="inline-flex size-10 items-center justify-center rounded-full text-black hover:bg-secondary"
          >
            <ChevronLeft className="size-7" strokeWidth={2} aria-hidden />
          </button>
          <h1 className="min-w-0 flex-1 truncate text-lg font-semibold">{STEPS[step]}</h1>
          <span className="pr-2 text-sm text-muted-foreground tabular-nums">
            {step + 1}/{STEPS.length}
          </span>
        </div>
        <div className="h-[3px] bg-secondary" aria-hidden>
          <motion.div
            className="h-full bg-black"
            initial={false}
            animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      <div className="container-page max-w-5xl px-4 pt-4 lg:pt-8">
        {/* Desktop heading */}
        <div className="hidden lg:block">
          <button
            type="button"
            onClick={back}
            className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="size-4" aria-hidden />
            {step > 0 ? "Orqaga" : "Profilga qaytish"}
          </button>
          <div className="mt-3 flex items-end justify-between gap-6">
            <h1 className="text-[28px] font-bold">{STEPS[step]}</h1>
            <ol className="flex items-center gap-2" aria-label="Bron qilish bosqichlari">
              {STEPS.map((label, i) => (
                <li key={label}>
                  <button
                    type="button"
                    disabled={i >= step}
                    onClick={() => move(i)}
                    aria-current={i === step ? "step" : undefined}
                    className={cn(
                      "inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-sm transition-colors disabled:cursor-default",
                      i === step ? "bg-black text-white" : "bg-white text-foreground hover:bg-brand-100",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-5 items-center justify-center rounded-full text-[11px] font-semibold",
                        i === step ? "bg-white text-black" : i < step ? "bg-mint text-black" : "bg-secondary",
                      )}
                    >
                      {i < step ? <Check className="size-3" aria-hidden /> : i + 1}
                    </span>
                    {label}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="grid gap-4 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-6">
          <div className="min-w-0">
            <AnimatePresence mode="wait" custom={direction} initial={false}>
              <motion.div
                key={step}
                initial={{ opacity: 0, x: direction * 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -20 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="space-y-3"
              >
                {step === 0 && (
                  <>
                    <DoctorMiniCard doctor={doctor} compact className="lg:hidden" />

                    {doctor.appointmentTypes.length > 1 && (
                      <div className="rounded-3xl bg-white p-4">
                        <p className="mb-3 text-sm text-muted-foreground">Qabul turi</p>
                        <div role="radiogroup" aria-label="Qabul turi" className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
                          {doctor.appointmentTypes.map((t) => {
                            const Icon = appointmentTypeIcon[t]
                            const selected = type === t
                            return (
                              <button
                                key={t}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                onClick={() => setType(t)}
                                className={cn(
                                  "inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[15px] transition-colors",
                                  selected
                                    ? "border-black bg-black text-white"
                                    : "border-neutral-200 bg-white text-foreground hover:border-black",
                                )}
                              >
                                <Icon className="size-[18px]" strokeWidth={1.75} aria-hidden />
                                {getAppointmentTypeMeta(t, getDoctorCategory(doctor)).short}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    <MonthCalendar
                      doctor={doctor}
                      value={date?.iso ?? null}
                      myBookedTimes={bookedTimesFor}
                      onChange={(day) => {
                        if (day.iso !== date?.iso) setTime(null)
                        setDate(day)
                      }}
                    />

                    {!date && (
                      <InfoCard
                        icon={<CalendarDays className="size-6" strokeWidth={1.6} aria-hidden />}
                        title="Kunni tanlang"
                        text="Kalendardan o‘zingizga qulay kunni belgilang."
                        tile
                      />
                    )}

                    {date && !working && (
                      <>
                        <InfoCard
                          icon={<CalendarX2 className="size-7 text-neutral-400" strokeWidth={1.5} aria-hidden />}
                          title="Dam olish kuni"
                          text="Bu kun dam olish kuni."
                        />
                        <InfoCard
                          icon={<CalendarX2 className="size-6" strokeWidth={1.75} aria-hidden />}
                          title="Navbat topilmadi"
                          text="Tanlangan kunda navbatlar yo‘q"
                          tile
                        />
                      </>
                    )}

                    {date && working && !hasFree && (
                      <InfoCard
                        icon={<CalendarX2 className="size-6" strokeWidth={1.75} aria-hidden />}
                        title="Navbat topilmadi"
                        text="Tanlangan kunda barcha vaqtlar band. Boshqa kunni tanlang."
                        tile
                      />
                    )}

                    {date && working && hasFree && (
                      <section className="rounded-3xl bg-white p-4 sm:p-6" aria-labelledby="slots-title">
                        <div className="mb-4 flex items-baseline justify-between gap-3">
                          <h2 id="slots-title" className="text-[17px] font-semibold">
                            Bo‘sh vaqtlar
                          </h2>
                          <p className="text-sm text-muted-foreground">{formatRelativeDay(date.iso, now)}</p>
                        </div>
                        {timeLost && (
                          <p className="mb-4 flex items-start gap-2 rounded-2xl bg-warning-soft px-4 py-3 text-sm text-amber-800">
                            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                            {time} vaqti endi bo‘sh emas. Iltimos, boshqa vaqtni tanlang.
                          </p>
                        )}
                        <TimeSlotSelector
                          doctor={doctor}
                          offset={date.offset}
                          iso={date.iso}
                          value={timeValid ? time : null}
                          onChange={setTime}
                        />
                      </section>
                    )}
                  </>
                )}

                {step === 1 && (
                  <section className="rounded-3xl bg-white p-4 sm:p-6">
                    <h2 className="text-[17px] font-semibold">Bemor ma’lumotlari</h2>
                    <p className="mt-1 text-sm text-muted-foreground">Ma’lumotlar faqat shu brauzerda saqlanadi (demo).</p>
                    {!user && (
                      <p className="mt-4 flex flex-wrap items-center gap-x-1.5 rounded-2xl bg-secondary px-4 py-3 text-sm text-muted-foreground">
                        <Info className="size-4 shrink-0" aria-hidden />
                        Tezroq to‘ldirish uchun
                        <button type="button" onClick={openLogin} className="font-semibold text-black underline-offset-2 hover:underline">
                          tizimga kiring
                        </button>
                      </p>
                    )}
                    <form
                      id="patient-form"
                      noValidate
                      onSubmit={form.handleSubmit((values) => {
                        setPatient(values)
                        move(2)
                      })}
                      className="mt-5 grid gap-4 sm:grid-cols-2"
                    >
                      <Field label="Ism" htmlFor="firstName" error={form.formState.errors.firstName?.message} required>
                        <Input
                          id="firstName"
                          autoComplete="given-name"
                          placeholder="Masalan, Aziza"
                          aria-invalid={!!form.formState.errors.firstName || undefined}
                          {...form.register("firstName")}
                        />
                      </Field>
                      <Field label="Familiya" htmlFor="lastName" error={form.formState.errors.lastName?.message} required>
                        <Input
                          id="lastName"
                          autoComplete="family-name"
                          placeholder="Masalan, Karimova"
                          aria-invalid={!!form.formState.errors.lastName || undefined}
                          {...form.register("lastName")}
                        />
                      </Field>
                      <Field label="Telefon raqami" htmlFor="phone" error={form.formState.errors.phone?.message} required>
                        <PhoneInput
                          id="phone"
                          className="h-12 rounded-2xl"
                          invalid={!!form.formState.errors.phone}
                          {...form.register("phone")}
                        />
                      </Field>
                      <Field label="Tug‘ilgan sana" htmlFor="birthDate" error={form.formState.errors.birthDate?.message} optional>
                        <Input
                          id="birthDate"
                          type="date"
                          max={now.toISOString().slice(0, 10)}
                          aria-invalid={!!form.formState.errors.birthDate || undefined}
                          {...form.register("birthDate")}
                        />
                      </Field>
                      <div className="sm:col-span-2">
                        <Field label="Izoh" htmlFor="note" error={form.formState.errors.note?.message} optional>
                          <Textarea
                            id="note"
                            rows={3}
                            maxLength={300}
                            placeholder="Shikoyat, istak yoki qo‘shimcha ma’lumot"
                            {...form.register("note")}
                          />
                        </Field>
                        <p className="mt-1.5 text-right text-xs text-faint tabular-nums">{(noteValue ?? "").length}/300</p>
                      </div>
                    </form>
                  </section>
                )}

                {step === 2 && date && time && patient && (
                  <>
                    {timeLost && (
                      <p className="flex items-start gap-2 rounded-2xl bg-warning-soft px-4 py-3 text-sm text-amber-800">
                        <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                        Tanlangan vaqt endi bo‘sh emas.
                        <button type="button" className="font-semibold underline" onClick={() => move(0)}>
                          Boshqa vaqt tanlash
                        </button>
                      </p>
                    )}
                    <BookingSummary
                      doctor={doctor}
                      clinic={clinic}
                      type={type}
                      date={date.iso}
                      time={time}
                      patient={{ ...patient, phone: `+998${patient.phone}` }}
                      onEdit={(s) => move(s)}
                    />
                    <p className="flex items-start gap-2 rounded-3xl bg-white p-4 text-sm text-muted-foreground">
                      <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
                      Bu demo simulyatsiya: navbat faqat shu brauzerda saqlanadi va haqiqiy muassasaga yuborilmaydi.
                    </p>
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Desktop action */}
            <div className="mt-4 hidden lg:block">{primaryAction}</div>
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-3">
              <DoctorMiniCard doctor={doctor} />
              <div className="rounded-3xl bg-white p-5">
                <h2 className="text-[15px] font-semibold">Sizning tanlovingiz</h2>
                <dl className="mt-3 space-y-2.5 text-sm">
                  <SummaryRow label="Qabul turi" value={getAppointmentTypeMeta(type, getDoctorCategory(doctor)).short} />
                  <SummaryRow label="Sana" value={date ? formatRelativeDay(date.iso, now) : null} />
                  <SummaryRow label="Vaqt" value={timeValid ? time : null} />
                  <SummaryRow label="Bemor" value={patient ? `${patient.firstName} ${patient.lastName}` : null} />
                </dl>
                <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                  <span className="text-sm text-muted-foreground">To‘lov (qabulda)</span>
                  <span className="text-base font-semibold">{formatConsultPrice(doctor.price)}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile fixed action */}
      <div className="fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-background via-background to-background/0 px-4 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden">
        {primaryAction}
      </div>
    </div>
  )
}

function InfoCard({
  icon,
  title,
  text,
  tile,
}: {
  icon: React.ReactNode
  title: string
  text: string
  tile?: boolean
}) {
  return (
    <div className="flex items-center gap-4 rounded-3xl bg-white px-5 py-5" role="status">
      <span
        className={cn(
          "flex shrink-0 items-center justify-center",
          tile ? "size-14 rounded-2xl bg-mint text-black" : "size-10 text-neutral-400",
        )}
      >
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[17px] font-semibold">{title}</p>
        <p className="mt-0.5 text-[15px] text-neutral-400">{text}</p>
      </div>
    </div>
  )
}

function Field({
  label,
  htmlFor,
  error,
  required,
  optional,
  children,
}: {
  label: string
  htmlFor: string
  error?: string
  required?: boolean
  optional?: boolean
  children: React.ReactNode
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 flex items-center gap-1 text-sm font-medium">
        {label}
        {required && <span className="text-error" aria-hidden>*</span>}
        {optional && <span className="font-normal text-faint">(ixtiyoriy)</span>}
      </label>
      {children}
      {error && (
        <p className="mt-1.5 text-sm text-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

function SummaryRow({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn("text-right font-medium", !value && "font-normal text-faint")}>{value ?? "Tanlanmagan"}</dd>
    </div>
  )
}

export function DoctorMiniCard({ doctor, className, compact }: { doctor: Doctor; className?: string; compact?: boolean }) {
  const clinic = getClinicById(doctor.clinicId)
  return (
    <div className={cn("rounded-3xl bg-white p-4 sm:p-5", className)}>
      <div className="flex items-center gap-3.5">
        <div className="relative shrink-0 pb-1.5">
          <div className={cn("relative overflow-hidden rounded-full bg-secondary", compact ? "size-14" : "size-16")}>
            <SafeImage
              src={doctor.photo}
              alt={providerName(doctor)}
              fill
              sizes="64px"
              className="object-cover"
              fallbackName={doctor.fullName}
            />
          </div>
          <RatingPill value={doctor.rating} className="absolute bottom-0 left-1/2 h-5 -translate-x-1/2 px-1.5 text-[11px] ring-2 ring-white" />
        </div>
        <div className="min-w-0 flex-1">
          <Link href={`/doctors/${doctor.slug}`} className="block truncate text-[16px] font-semibold hover:underline">
            {providerName(doctor)}
          </Link>
          <p className="truncate text-sm text-muted-foreground">{getSpecialtyName(doctor.specialty)}</p>
          {compact && clinic && (
            <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
              <MapPin className="size-3.5 shrink-0" aria-hidden />
              <span className="truncate">{clinic.name}</span>
            </p>
          )}
        </div>
        {compact && (
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Narx</p>
            <p className="text-sm font-semibold whitespace-nowrap">{formatConsultPrice(doctor.price)}</p>
          </div>
        )}
      </div>
      {!compact && clinic && (
        <div className="mt-4 space-y-1 border-t border-border pt-4 text-sm">
          <p className="font-medium">{clinic.name}</p>
          <p className="text-muted-foreground">
            {clinic.city}, {clinic.district}, {clinic.address}
          </p>
        </div>
      )}
    </div>
  )
}

export function BookingWizardSkeleton() {
  return (
    <div className="pb-32 lg:pb-16" aria-busy="true">
      <span className="sr-only">Yuklanmoqda…</span>
      <div className="flex h-16 items-center gap-3 bg-white px-4 lg:hidden">
        <Skeleton className="size-8 rounded-full" />
        <Skeleton className="h-5 w-36" />
      </div>
      <div className="container-page max-w-5xl px-4 pt-4 lg:pt-8">
        <Skeleton className="hidden h-9 w-64 lg:block" />
        <div className="grid gap-4 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-6">
          <div className="space-y-3">
            <Skeleton className="h-24 rounded-3xl bg-white lg:hidden" />
            <Skeleton className="h-[420px] rounded-3xl bg-white" />
            <Skeleton className="h-24 rounded-3xl bg-white" />
          </div>
          <div className="hidden space-y-3 lg:block">
            <Skeleton className="h-40 rounded-3xl bg-white" />
            <Skeleton className="h-52 rounded-3xl bg-white" />
          </div>
        </div>
      </div>
    </div>
  )
}
