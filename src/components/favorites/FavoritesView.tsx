"use client"

import { useState } from "react"
import Link from "next/link"
import { AnimatePresence, motion } from "motion/react"
import { HeartOff, Trash2 } from "lucide-react"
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
import { PillTabs } from "@/components/appointments/PillTabs"
import { DoctorCard } from "@/components/doctors/DoctorCard"
import { ClinicCard } from "@/components/clinics/ClinicCard"
import { EmptyState } from "@/components/shared/EmptyState"
import { CardGridSkeleton } from "@/components/shared/LoadingSkeleton"
import { usePersistHydrated } from "@/components/shared/StoreHydrator"
import { getClinicById } from "@/data/clinics"
import { getDoctorById } from "@/data/doctors"
import { useFavorites } from "@/hooks/useFavorites"
import type { Clinic, Doctor } from "@/types"

type Tab = "doctors" | "clinics"

export function FavoritesView() {
  const hydrated = usePersistHydrated(useFavorites)
  const doctorIds = useFavorites((s) => s.doctors)
  const clinicIds = useFavorites((s) => s.clinics)
  const [tab, setTab] = useState<Tab>("doctors")
  const [confirmOpen, setConfirmOpen] = useState(false)

  if (!hydrated) return <CardGridSkeleton className="mt-6" count={3} />

  const doctors = doctorIds.map(getDoctorById).filter((d): d is Doctor => !!d)
  const clinics = clinicIds.map(getClinicById).filter((c): c is Clinic => !!c)
  const current = tab === "doctors" ? doctors.length : clinics.length

  function clearCurrent() {
    const ids = tab === "doctors" ? doctorIds : clinicIds
    const kind = tab === "doctors" ? "doctor" : "clinic"
    const { remove, toggle } = useFavorites.getState()
    ids.forEach((id) => remove(kind, id))
    setConfirmOpen(false)
    toast("Ro‘yxat tozalandi", {
      action: { label: "Qaytarish", onClick: () => [...ids].reverse().forEach((id) => toggle(kind, id)) },
    })
  }

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PillTabs
          label="Sevimlilar turi"
          value={tab}
          onChange={setTab}
          items={[
            { value: "doctors", label: "Shifokorlar", count: doctors.length },
            { value: "clinics", label: "Klinikalar", count: clinics.length },
          ]}
        />

        {current > 0 && (
          <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
            <AlertDialogTrigger render={<Button variant="ghost" size="sm" className="text-muted-foreground" />}>
              <Trash2 aria-hidden /> Barchasini tozalash
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-3xl">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-lg font-semibold">Ro‘yxatni tozalaysizmi?</AlertDialogTitle>
                <AlertDialogDescription>
                  Barcha saqlangan {tab === "doctors" ? "mutaxassislar" : "muassasalar"} sevimlilardan olib tashlanadi.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Bekor qilish</AlertDialogCancel>
                <AlertDialogAction onClick={clearCurrent}>Tozalash</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      <div className="mt-4">
        {tab === "doctors" ? (
          doctors.length === 0 ? (
            <EmptyState
              className="rounded-3xl border-0 bg-white"
              icon={HeartOff}
              title="Saqlangan mutaxassislar yo‘q"
              description="Mutaxassis kartasidagi yurakcha belgisini bosib, uni shu yerga saqlang."
              action={
                <Link href="/doctors" className={buttonVariants()}>
                  Shifokorlarni ko‘rish
                </Link>
              }
            />
          ) : (
            <Grid>
              {doctors.map((d) => (
                <Item key={d.id}>
                  <DoctorCard doctor={d} className="h-full" />
                </Item>
              ))}
            </Grid>
          )
        ) : clinics.length === 0 ? (
          <EmptyState
            className="rounded-3xl border-0 bg-white"
            icon={HeartOff}
            title="Saqlangan muassasalar yo‘q"
            description="Klinika kartasidagi yurakcha belgisini bosib, uni shu yerga saqlang."
            action={
              <Link href="/clinics" className={buttonVariants()}>
                Klinikalarni ko‘rish
              </Link>
            }
          />
        ) : (
          <Grid>
            {clinics.map((c) => (
              <Item key={c.id}>
                <ClinicCard clinic={c} className="h-full" />
              </Item>
            ))}
          </Grid>
        )}
      </div>
    </div>
  )
}

function Grid({ children }: { children: React.ReactNode }) {
  return (
    <motion.ul layout className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
      <AnimatePresence initial={false}>
        {children}
      </AnimatePresence>
    </motion.ul>
  )
}

function Item({ children }: { children: React.ReactNode }) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.li>
  )
}
