"use client"

import { useState } from "react"
import Link from "next/link"
import { Building2, CalendarDays, Clock, Eye, Printer, RotateCcw, XCircle } from "lucide-react"
import { toast } from "sonner"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { StatusBadge } from "@/components/shared/Badges"
import { SafeImage } from "@/components/shared/SafeImage"
import { appointmentTypeIcon } from "@/components/booking/BookingSummary"
import { AppointmentTicket } from "./AppointmentTicket"
import { getAppointmentTypeMeta } from "@/data/appointments"
import { getClinicById } from "@/data/clinics"
import { getDoctorById, providerName, getDoctorCategory } from "@/data/doctors"
import { getSpecialtyName } from "@/data/specialties"
import { useAppointments } from "@/hooks/useAppointments"
import { formatLongDate } from "@/lib/schedule"
import { cn } from "@/lib/utils"
import type { Appointment, AppointmentStatus } from "@/types"

interface AppointmentCardProps {
  appointment: Appointment
  status: AppointmentStatus
  onPrint: (appointment: Appointment) => void
}

export function AppointmentCard({ appointment, status, onPrint }: AppointmentCardProps) {
  const doctor = getDoctorById(appointment.doctorId)
  const clinic = getClinicById(appointment.clinicId)
  const cancel = useAppointments((s) => s.cancel)
  const TypeIcon = appointmentTypeIcon[appointment.type]
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <article
      className={cn(
        "rounded-3xl bg-white p-4 transition-shadow hover:shadow-card-hover sm:p-5",
        status === "cancelled" && "bg-white/70",
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <div
            className={cn(
              "relative size-14 shrink-0 overflow-hidden rounded-full bg-secondary",
              status === "cancelled" && "opacity-60 grayscale",
            )}
          >
            {doctor && (
              <SafeImage
                src={doctor.photo}
                alt={providerName(doctor)}
                fill
                sizes="56px"
                className="object-cover"
                fallbackName={doctor.fullName}
              />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={status} />
              <span className="font-mono text-xs text-muted-foreground">{appointment.id}</span>
            </div>
            <h3 className="mt-2 truncate text-[16px] font-semibold">
              {doctor ? (
                <Link href={`/doctors/${doctor.slug}`} className="hover:underline">
                  {providerName(doctor)}
                </Link>
              ) : (
                "Mutaxassis"
              )}
            </h3>
            {doctor && <p className="text-sm text-muted-foreground">{getSpecialtyName(doctor.specialty)}</p>}
            {clinic && (
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <Building2 className="size-4 shrink-0 text-faint" aria-hidden />
                <span className="truncate">{clinic.name}</span>
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-2xl bg-secondary p-3.5 text-sm sm:w-64 sm:shrink-0">
          <div className="col-span-2 flex items-center gap-2">
            <CalendarDays className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            <span className={cn("font-medium", status === "cancelled" && "line-through decoration-faint")}>
              {formatLongDate(appointment.date)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            <span className="font-semibold tabular-nums">{appointment.time}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <TypeIcon className="size-4 shrink-0" aria-hidden />
            {getAppointmentTypeMeta(appointment.type, getDoctorCategory(doctor)).short}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
        <Dialog>
          <DialogTrigger render={<Button variant="outline" size="sm" />}>
            <Eye aria-hidden /> Batafsil
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] gap-0 overflow-y-auto rounded-3xl p-0 sm:max-w-lg" showCloseButton={false}>
            <DialogTitle className="sr-only">Navbat tafsilotlari — {appointment.id}</DialogTitle>
            <AppointmentTicket appointment={appointment} status={status} className="rounded-none border-0" />
            <div className="flex flex-wrap justify-end gap-2 border-t border-border p-4">
              <Button variant="outline" onClick={() => onPrint(appointment)}>
                <Printer aria-hidden /> Chop etish
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Button variant="ghost" size="sm" onClick={() => onPrint(appointment)}>
          <Printer aria-hidden /> Chop etish
        </Button>

        {status === "upcoming" && (
          <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
            <AlertDialogTrigger
              render={<Button variant="ghost" size="sm" className="text-error hover:bg-red-50 hover:text-error sm:ml-auto" />}
            >
              <XCircle aria-hidden /> Bekor qilish
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-3xl">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-lg font-semibold">Navbatni bekor qilasizmi?</AlertDialogTitle>
                <AlertDialogDescription>
                  {doctor ? providerName(doctor) : "Mutaxassis"} qabuli — {formatLongDate(appointment.date)},{" "}
                  {appointment.time}. Bu amalni ortga qaytarib bo‘lmaydi.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Yo‘q, qoldirish</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-error text-white shadow-none hover:bg-red-700"
                  onClick={() => {
                    cancel(appointment.id)
                    setConfirmOpen(false)
                    toast("Navbat bekor qilindi", { description: appointment.id })
                  }}
                >
                  Ha, bekor qilish
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}

        {status !== "upcoming" && doctor && (
          <Link href={`/booking/${doctor.id}`} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "sm:ml-auto")}>
            <RotateCcw aria-hidden /> Qayta yozilish
          </Link>
        )}
      </div>
    </article>
  )
}
