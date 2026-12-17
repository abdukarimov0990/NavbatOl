"use client"

import { useEffect, useMemo, useState, useTransition } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { LayoutGrid, List, Search, SearchX, SlidersHorizontal, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { EmptyState } from "@/components/shared/EmptyState"
import { CardGridSkeleton } from "@/components/shared/LoadingSkeleton"
import { DoctorCard } from "./DoctorCard"
import { DoctorFilters, type ParamUpdates } from "./DoctorFilters"
import {
  PAGE_SIZE,
  PRICE_MAX,
  countActiveFilters,
  filterDoctors,
  parseFilters,
  sortOptions,
  type SortKey,
} from "./doctor-search"
import { getSpecialty, getSpecialtyName } from "@/data/specialties"
import { getInstitutionTypeLabel } from "@/data/clinics"
import { useDebounce } from "@/hooks/useDebounce"
import { useNow } from "@/hooks/useToday"
import { formatRelativeDay } from "@/lib/schedule"
import { cn, formatPrice } from "@/lib/utils"
import type { InstitutionType } from "@/types"

export function DoctorsDirectory() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const paramsKey = searchParams.toString()
  const filters = useMemo(() => parseFilters(new URLSearchParams(paramsKey)), [paramsKey])
  const now = useNow()
  const [isPending, startTransition] = useTransition()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [search, setSearch] = useState(filters.q)
  const debouncedSearch = useDebounce(search, 300)

  function setParams(updates: ParamUpdates, { keepPage = false } = {}) {
    const next = new URLSearchParams(paramsKey)
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === "") next.delete(key)
      else next.set(key, value)
    }
    if (!keepPage && !("page" in updates)) next.delete("page")
    const qs = next.toString()
    startTransition(() => {
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    })
  }

  // Push debounced search text to the URL
  useEffect(() => {
    if (debouncedSearch.trim() !== filters.q) setParams({ q: debouncedSearch.trim() || null })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch])

  const results = useMemo(() => filterDoctors(filters, now), [filters, now])
  const visible = results.slice(0, filters.page * PAGE_SIZE)
  const activeCount = countActiveFilters(filters)
  const waitingForDate = !!filters.date && !now

  const singleSpecialty = filters.specialty.length === 1 ? getSpecialty(filters.specialty[0]) : undefined
  const title = singleSpecialty
    ? singleSpecialty.plural
    : filters.category === "beauty"
      ? "Ustalar: sartarosh, stilist, kosmetolog"
      : filters.category === "medical"
        ? "Shifokorlar"
        : "Mutaxassislar"

  function clearAll() {
    setSearch("")
    const keep: ParamUpdates = {}
    for (const key of new URLSearchParams(paramsKey).keys()) {
      if (key !== "sort" && key !== "view") keep[key] = null
    }
    setParams(keep)
  }

  const chips: { key: string; label: string; updates: ParamUpdates; onRemove?: () => void }[] = []
  if (filters.q)
    chips.push({ key: "q", label: `“${filters.q}”`, updates: { q: null }, onRemove: () => setSearch("") })
  for (const s of filters.specialty)
    chips.push({
      key: `s-${s}`,
      label: getSpecialtyName(s),
      updates: { specialty: filters.specialty.filter((x) => x !== s).join(",") || null },
    })
  if (filters.category)
    chips.push({
      key: "category",
      label: filters.category === "beauty" ? "Go‘zallik va parvarish" : "Tibbiyot",
      updates: { category: null },
    })
  if (filters.city) chips.push({ key: "city", label: filters.city, updates: { city: null, district: null } })
  if (filters.district) chips.push({ key: "district", label: filters.district, updates: { district: null } })
  if (filters.type)
    chips.push({ key: "type", label: getInstitutionTypeLabel(filters.type as InstitutionType), updates: { type: null } })
  if (filters.ownership)
    chips.push({
      key: "own",
      label: filters.ownership === "state" ? "Davlat muassasalari" : "Xususiy muassasalar",
      updates: { ownership: null },
    })
  if (filters.date)
    chips.push({
      key: "date",
      label: now ? formatRelativeDay(filters.date, now) : filters.date,
      updates: { date: null },
    })
  if (filters.exp) chips.push({ key: "exp", label: `${filters.exp}+ yil tajriba`, updates: { exp: null } })
  if (filters.rating) chips.push({ key: "rating", label: `Reyting ${filters.rating}+`, updates: { rating: null } })
  if (filters.minPrice > 0 || filters.maxPrice < PRICE_MAX)
    chips.push({
      key: "price",
      label: `${filters.minPrice ? formatPrice(filters.minPrice) : "0"} – ${
        filters.maxPrice < PRICE_MAX ? formatPrice(filters.maxPrice) : "∞"
      }`,
      updates: { minPrice: null, maxPrice: null },
    })
  if (filters.online) chips.push({ key: "online", label: "Online konsultatsiya", updates: { online: null } })
  if (filters.today) chips.push({ key: "today", label: "Bugun qabul", updates: { today: null } })

  const showSkeleton = isPending || waitingForDate

  return (
    <div className="container-page pt-6 pb-16 lg:pt-10">
      <div className="flex flex-col gap-1.5">
        <p className="text-sm text-muted-foreground">Mutaxassislar katalogi</p>
        <h1 className="text-[28px] font-bold sm:text-4xl">{title}</h1>
        <p className="max-w-2xl text-muted-foreground">
          {singleSpecialty
            ? `${singleSpecialty.description}. Qulay vaqtni tanlang va online navbat oling.`
            : "Shifokorlar, sartaroshlar, stilistlar va boshqa ustalar — mutaxassislik, hudud va narx bo‘yicha saralang (demo)."}
        </p>
      </div>

      <div className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="tablist" aria-label="Xizmat turi">
        {[
          { value: "", label: "Barchasi" },
          { value: "medical", label: "Tibbiyot" },
          { value: "beauty", label: "Go‘zallik va parvarish" },
        ].map((tab) => {
          const active = filters.category === tab.value
          return (
            <button
              key={tab.value || "all"}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setParams({ category: tab.value || null, specialty: null })}
              className={cn(
                "inline-flex h-11 shrink-0 items-center rounded-full px-5 text-[15px] transition-colors",
                active ? "bg-black font-medium text-white" : "bg-white text-neutral-600 hover:text-black",
              )}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="hidden lg:block" aria-label="Filtrlar">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-3xl bg-white px-5 pb-2 [scrollbar-width:thin]">
            <div className="sticky top-0 z-10 -mx-4 flex items-center justify-between border-b bg-white px-4 py-3.5">
              <h2 className="text-base font-semibold">Filtrlar</h2>
              {activeCount > 0 && (
                <button type="button" onClick={clearAll} className="text-sm font-medium text-foreground underline-offset-4 hover:underline">
                  Tozalash
                </button>
              )}
            </div>
            <DoctorFilters filters={filters} onChange={setParams} />
          </div>
        </aside>

        <section aria-label="Natijalar" className="min-w-0">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-5 size-6 -translate-y-1/2 text-neutral-400" strokeWidth={1.75} aria-hidden />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Mutaxassis, xizmat yoki muassasa"
                aria-label="Shifokorlarni qidirish"
                className="h-14 w-full rounded-full border border-transparent bg-white pr-12 pl-14 text-[17px] outline-none transition placeholder:text-neutral-400 focus:border-black/10 focus:ring-3 focus:ring-black/5 [&::-webkit-search-cancel-button]:hidden"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Qidiruvni tozalash"
                  className="absolute top-1/2 right-4 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-faint hover:bg-secondary hover:text-foreground"
                >
                  <X className="size-4" aria-hidden />
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="h-12 flex-1 border-transparent bg-white lg:hidden"
                onClick={() => setMobileOpen(true)}
              >
                <SlidersHorizontal aria-hidden />
                Filtrlar
                {activeCount > 0 && (
                  <span className="rounded-full bg-black px-1.5 text-xs leading-5 text-white">{activeCount}</span>
                )}
              </Button>
              <Select
                value={filters.sort}
                onValueChange={(v) => setParams({ sort: v && v !== "recommended" ? String(v) : null }, { keepPage: true })}
                items={sortOptions}
              >
                <SelectTrigger className="h-12 flex-1 rounded-full border-transparent sm:w-52 sm:flex-none" aria-label="Saralash">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="end">
                  {sortOptions.map((o) => (
                    <SelectItem key={o.value} value={o.value as SortKey}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="hidden rounded-full bg-white p-1 md:flex" role="group" aria-label="Ko‘rinish">
                {(
                  [
                    { v: "grid", Icon: LayoutGrid, label: "Katak ko‘rinishi" },
                    { v: "list", Icon: List, label: "Ro‘yxat ko‘rinishi" },
                  ] as const
                ).map(({ v, Icon, label }) => (
                  <button
                    key={v}
                    type="button"
                    aria-label={label}
                    aria-pressed={filters.view === v}
                    onClick={() => setParams({ view: v === "grid" ? null : v }, { keepPage: true })}
                    className={cn(
                      "inline-flex size-10 items-center justify-center rounded-full transition-colors",
                      filters.view === v ? "bg-black text-white" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className="size-4" aria-hidden />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <p className="mr-2 text-sm text-muted-foreground" aria-live="polite">
              {waitingForDate ? (
                "Qidirilmoqda…"
              ) : (
                <>
                  <span className="font-semibold text-foreground">{results.length}</span> ta mutaxassis topildi
                </>
              )}
            </p>
            {chips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => {
                  chip.onRemove?.()
                  setParams(chip.updates)
                }}
                className="inline-flex h-9 max-w-full items-center gap-1.5 rounded-full bg-black pr-2.5 pl-3.5 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800"
                aria-label={`${chip.label} filtrini olib tashlash`}
              >
                <span className="truncate">{chip.label}</span>
                <X className="size-3.5 shrink-0" aria-hidden />
              </button>
            ))}
            {chips.length > 1 && (
              <button type="button" onClick={clearAll} className="text-sm font-medium text-muted-foreground hover:text-foreground">
                Tozalash
              </button>
            )}
          </div>

          <div className="mt-5">
            {showSkeleton ? (
              <CardGridSkeleton
                count={6}
                className={filters.view === "list" ? "sm:grid-cols-1 xl:grid-cols-1" : "sm:grid-cols-2 xl:grid-cols-3"}
              />
            ) : results.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title="Hech narsa topilmadi"
                description="Tanlangan filtrlar bo‘yicha mutaxassis topilmadi. Filtrlarni o‘zgartiring yoki tozalang."
                action={<Button onClick={clearAll}>Filtrlarni tozalash</Button>}
              />
            ) : (
              <>
                <ul
                  className={cn(
                    "grid gap-5",
                    filters.view === "list" ? "grid-cols-1" : "sm:grid-cols-2 xl:grid-cols-3",
                  )}
                >
                  {visible.map((d) => (
                    <li key={d.id} className="flex">
                      <DoctorCard doctor={d} layout={filters.view} className="w-full" />
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-col items-center gap-3">
                  <p className="text-sm text-muted-foreground">
                    {visible.length} / {results.length} ta ko‘rsatilmoqda
                  </p>
                  {visible.length < results.length && (
                    <Button
                      variant="outline"
                      size="lg"
                      className="bg-white"
                      onClick={() => setParams({ page: String(filters.page + 1) })}
                    >
                      Ko‘proq ko‘rsatish
                    </Button>
                  )}
                </div>
              </>
            )}
          </div>
        </section>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="bottom" className="max-h-[88vh] gap-0 rounded-t-3xl p-0">
          <SheetHeader className="flex-row items-center justify-between border-b px-5 py-4">
            <SheetTitle className="text-lg">Filtrlar</SheetTitle>
            {activeCount > 0 && (
              <button type="button" onClick={clearAll} className="mr-10 text-sm font-medium underline underline-offset-4">
                Tozalash ({activeCount})
              </button>
            )}
          </SheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-5">
            <DoctorFilters filters={filters} onChange={setParams} />
          </div>
          <SheetFooter className="border-t p-4">
            <Button size="lg" className="w-full" onClick={() => setMobileOpen(false)}>
              Natijalarni ko‘rsatish ({results.length})
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}
