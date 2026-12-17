"use client"

import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useMemo, useRef, useState, useTransition } from "react"
import { Building2, LayoutList, Map as MapIcon, MapPin, Search, SlidersHorizontal, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { EmptyState } from "@/components/shared/EmptyState"
import { CardGridSkeleton } from "@/components/shared/LoadingSkeleton"
import { Rating } from "@/components/shared/Rating"
import { InstitutionBadge } from "@/components/shared/Badges"
import { getInstitutionTypeLabel } from "@/data/clinics"
import { getSpecialtyName } from "@/data/specialties"
import { useNow } from "@/hooks/useToday"
import { cn } from "@/lib/utils"
import { ClinicCard } from "./ClinicCard"
import { ClinicFilters } from "./ClinicFilters"
import { ClinicMap } from "./ClinicMap"
import { countActiveFilters, filterClinics, parseClinicFilters } from "./clinic-filters"
import type { Clinic } from "@/types"

const PAGE_SIZE = 9

const quickTabs = [
  { key: "all", label: "Barchasi", patch: { category: null, type: null, ownership: null } },
  { key: "medical", label: "Tibbiyot", patch: { category: "medical", type: null, ownership: null } },
  { key: "beauty", label: "Go‘zallik", patch: { category: "beauty", type: null, ownership: null } },
  { key: "state", label: "Davlat", patch: { category: null, type: null, ownership: "state" } },
  { key: "barbershop", label: "Sartaroshxonalar", patch: { category: null, type: "barbershop", ownership: null } },
  { key: "beauty-salon", label: "Go‘zallik salonlari", patch: { category: null, type: "beauty-salon", ownership: null } },
  { key: "spa-center", label: "SPA", patch: { category: null, type: "spa-center", ownership: null } },
  { key: "private", label: "Xususiy klinikalar", patch: { category: null, type: "private-clinic", ownership: null } },
  { key: "laboratory", label: "Laboratoriyalar", patch: { category: null, type: "laboratory", ownership: null } },
  { key: "diagnostic-center", label: "Diagnostika", patch: { category: null, type: "diagnostic-center", ownership: null } },
] as const

const sortItems = [
  { value: "recommended", label: "Tavsiya etilgan" },
  { value: "rating", label: "Reyting bo‘yicha" },
  { value: "doctors", label: "Mutaxassislar soni" },
]

const typeTitles: Record<string, string> = {
  "private-clinic": "Xususiy klinikalar",
  "state-polyclinic": "Davlat poliklinikalari",
  "state-hospital": "Davlat shifoxonalari",
  "family-clinic": "Oilaviy shifokorlik punktlari",
  laboratory: "Laboratoriyalar",
  "diagnostic-center": "Diagnostika markazlari",
  barbershop: "Sartaroshxonalar",
  "beauty-salon": "Go‘zallik salonlari",
  "spa-center": "SPA va massaj markazlari",
}

export function ClinicsDirectory() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()
  const now = useNow()
  const filters = useMemo(() => parseClinicFilters(new URLSearchParams(searchParams.toString())), [searchParams])
  const [query, setQuery] = useState(filters.q)
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [visible, setVisible] = useState(PAGE_SIZE)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  function update(patch: Partial<Record<string, string | null>>) {
    const next = new URLSearchParams(searchParams.toString())
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === undefined || v === "") next.delete(k)
      else next.set(k, v)
    }
    const qs = next.toString()
    setVisible(PAGE_SIZE)
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }))
  }

  /** Debounced sync of the search box into the URL */
  function onQueryChange(value: string) {
    setQuery(value)
    if (searchTimer.current) clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => update({ q: value.trim() || null }), 300)
  }

  const results = useMemo(() => filterClinics(filters, now), [filters, now])
  const waitingForClock = filters.open && !now
  const activeCount = countActiveFilters(filters)

  const title =
    filters.ownership === "state"
      ? "Davlat tibbiyot muassasalari"
      : filters.type
        ? typeTitles[filters.type]
        : filters.ownership === "private"
          ? "Xususiy tibbiyot muassasalari"
          : filters.category === "beauty"
            ? "Sartaroshxona va go‘zallik salonlari"
            : filters.category === "medical"
              ? "Klinikalar va tibbiyot muassasalari"
              : "Barcha muassasalar"

  const activeTab =
    quickTabs.find((t) => {
      const p = t.patch as { category: string | null; type: string | null; ownership: string | null }
      return (
        (p.category ?? "") === filters.category &&
        (p.type ?? "") === filters.type &&
        (p.ownership ?? "") === filters.ownership
      )
    })?.key ?? null

  const chips: { label: string; patch: Partial<Record<string, string | null>> }[] = []
  if (filters.q) chips.push({ label: `“${filters.q}”`, patch: { q: null } })
  if (filters.category)
    chips.push({ label: filters.category === "beauty" ? "Go‘zallik" : "Tibbiyot", patch: { category: null } })
  if (filters.type) chips.push({ label: getInstitutionTypeLabel(filters.type), patch: { type: null } })
  if (filters.ownership)
    chips.push({ label: filters.ownership === "state" ? "Davlat" : "Xususiy", patch: { ownership: null } })
  if (filters.region) chips.push({ label: filters.region, patch: { region: null, city: null, district: null } })
  if (filters.city) chips.push({ label: filters.city, patch: { city: null, district: null } })
  if (filters.district) chips.push({ label: filters.district, patch: { district: null } })
  if (filters.rating) chips.push({ label: `Reyting ${filters.rating}+`, patch: { rating: null } })
  if (filters.specialty) chips.push({ label: getSpecialtyName(filters.specialty), patch: { specialty: null } })
  if (filters.open) chips.push({ label: "Bugun ishlaydi", patch: { open: null } })
  if (filters.available) chips.push({ label: "Navbat mavjud", patch: { available: null } })

  function resetAll() {
    setQuery("")
    setVisible(PAGE_SIZE)
    startTransition(() =>
      router.replace(filters.view === "map" ? `${pathname}?view=map` : pathname, { scroll: false }),
    )
  }

  return (
    <div className="container-page py-8 lg:py-10">
      <div className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            Bosh sahifa
          </Link>{" "}
          / Muassasalar
        </p>
        <h1 className="text-[28px] font-bold sm:text-4xl">{title}</h1>
        <p className="text-muted-foreground">
          {filters.ownership === "state"
            ? "Davlat poliklinikalari, shifoxonalar, oilaviy shifokorlik punktlari va diagnostika markazlari."
            : filters.category === "beauty" || filters.type === "barbershop" || filters.type === "beauty-salon" || filters.type === "spa-center"
              ? "Sartaroshxonalar, go‘zallik salonlari va SPA markazlari."
              : "Klinikalar, poliklinikalar, laboratoriyalar, sartaroshxonalar va go‘zallik salonlari."}
        </p>
      </div>

      <div className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="tablist">
        {quickTabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={activeTab === t.key}
            onClick={() => update(t.patch)}
            className={cn(
              "h-11 shrink-0 rounded-full border px-5 text-[15px] transition-colors",
              activeTab === t.key
                ? "border-black bg-black font-medium text-white"
                : "border-transparent bg-white text-neutral-600 hover:text-foreground",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[272px_1fr]">
        <aside className="hidden lg:block" aria-label="Filtrlar">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-3xl bg-white p-5">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-base font-semibold">Filtrlar</h2>
              {activeCount > 0 && (
                <button type="button" onClick={resetAll} className="text-sm font-medium underline-offset-4 hover:underline">
                  Tozalash
                </button>
              )}
            </div>
            <ClinicFilters filters={filters} onChange={update} />
          </div>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-5 z-10 size-6 -translate-y-1/2 text-neutral-400" strokeWidth={1.75} aria-hidden />
              <Input
                type="search"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="Muassasa nomi, manzil yoki xizmat"
                aria-label="Muassasalarni qidirish"
                className="h-14 rounded-full border-transparent pl-14 text-[17px] md:text-[17px] placeholder:text-neutral-400"
              />
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="relative h-12 border-transparent lg:hidden"
                onClick={() => setMobileFiltersOpen(true)}
              >
                <SlidersHorizontal aria-hidden />
                Filtrlar
                {activeCount > 0 && (
                  <span className="flex size-5 items-center justify-center rounded-full bg-black text-[11px] text-white">
                    {activeCount}
                  </span>
                )}
              </Button>
              <Select items={sortItems} value={filters.sort} onValueChange={(v) => update({ sort: v === "recommended" ? null : String(v) })}>
                <SelectTrigger aria-label="Saralash" className="h-12 min-w-0 flex-1 rounded-full border-transparent sm:w-52 sm:flex-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sortItems.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex h-12 shrink-0 rounded-full bg-white p-1" role="group" aria-label="Ko‘rinish">
                {(
                  [
                    { v: "list", Icon: LayoutList, label: "Ro‘yxat" },
                    { v: "map", Icon: MapIcon, label: "Xarita" },
                  ] as const
                ).map(({ v, Icon, label }) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={filters.view === v}
                    aria-label={label}
                    onClick={() => update({ view: v === "list" ? null : v })}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors",
                      filters.view === v ? "bg-black text-white" : "text-neutral-500 hover:text-foreground",
                    )}
                  >
                    <Icon className="size-4" aria-hidden />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <p className="mr-2 text-sm text-muted-foreground" aria-live="polite">
              <span className="font-semibold text-foreground">{waitingForClock ? "…" : results.length}</span> ta
              muassasa topildi
            </p>
            {chips.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={() => {
                  if ("q" in c.patch) setQuery("")
                  update(c.patch)
                }}
                className="inline-flex h-9 items-center gap-1 rounded-full bg-black pr-2.5 pl-3.5 text-[13px] font-medium text-white hover:bg-neutral-800"
                aria-label={`${c.label} filtrini olib tashlash`}
              >
                {c.label}
                <X className="size-3.5" aria-hidden />
              </button>
            ))}
            {chips.length > 1 && (
              <button type="button" onClick={resetAll} className="text-xs font-medium text-muted-foreground hover:text-foreground">
                Hammasini tozalash
              </button>
            )}
          </div>

          <div className={cn("mt-5 transition-opacity", isPending && "opacity-60")}>
            {waitingForClock ? (
              <CardGridSkeleton count={6} kind="clinic" className="xl:grid-cols-3" />
            ) : results.length === 0 ? (
              <EmptyState
                icon={Building2}
                title="Muassasa topilmadi"
                description="Qidiruv shartlarini o‘zgartirib ko‘ring yoki filtrlarni tozalang."
                action={<Button onClick={resetAll}>Filtrlarni tozalash</Button>}
              />
            ) : filters.view === "map" ? (
              <MapView results={results} selectedId={selectedId} onSelect={setSelectedId} />
            ) : (
              <>
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {results.slice(0, visible).map((c) => (
                    <ClinicCard key={c.id} clinic={c} />
                  ))}
                </div>
                {visible < results.length && (
                  <div className="mt-8 flex flex-col items-center gap-2">
                    <Button variant="outline" size="lg" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                      Yana ko‘rsatish
                    </Button>
                    <p className="text-xs text-muted-foreground">
                      {Math.min(visible, results.length)} / {results.length} ko‘rsatildi
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
        <SheetContent side="bottom" className="max-h-[88vh] gap-0 rounded-t-3xl p-0">
          <SheetHeader className="border-b px-5 py-4">
            <SheetTitle>Filtrlar</SheetTitle>
          </SheetHeader>
          <div className="overflow-y-auto px-5 py-5">
            <ClinicFilters filters={filters} onChange={update} />
          </div>
          <SheetFooter className="flex-row gap-2 border-t p-4">
            <Button variant="outline" className="flex-1" onClick={resetAll}>
              Tozalash
            </Button>
            <Button className="flex-[2]" onClick={() => setMobileFiltersOpen(false)}>
              Natijalarni ko‘rsatish ({results.length})
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}

function MapView({
  results,
  selectedId,
  onSelect,
}: {
  results: Clinic[]
  selectedId: string | null
  onSelect: (id: string | null) => void
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
      <ClinicMap
        clinics={results}
        selectedId={selectedId}
        onSelect={onSelect}
        className="h-[420px] sm:h-[520px] xl:h-[620px]"
      />
      <ul className="space-y-2 xl:max-h-[620px] xl:overflow-y-auto xl:pr-1" aria-label="Muassasalar ro‘yxati">
        {results.map((c) => {
          const active = c.id === selectedId
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => onSelect(active ? null : c.id)}
                aria-pressed={active}
                className={cn(
                  "flex w-full items-start gap-3 rounded-2xl border bg-white p-3.5 text-left transition-all",
                  active ? "border-black ring-1 ring-black" : "border-transparent hover:border-neutral-300",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full text-white",
                    c.ownership === "state" ? "bg-state" : "bg-primary",
                  )}
                >
                  <MapPin className="size-4" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{c.name}</span>
                  <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                    {c.city}, {c.district}
                  </span>
                  <span className="mt-1.5 flex flex-wrap items-center gap-2">
                    <Rating value={c.rating} showCount={false} className="text-xs" />
                    <InstitutionBadge type={c.type} ownership={c.ownership} className="h-5 px-2 text-[11px]" />
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

