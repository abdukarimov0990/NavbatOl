"use client"

import { useState } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { SpecialtyIcon } from "@/components/shared/SpecialtyIcon"
import { institutionTypes } from "@/data/clinics"
import { cities, getDistricts } from "@/data/locations"
import { serviceCategories, specialties } from "@/data/specialties"
import { cn, formatPrice } from "@/lib/utils"
import { PRICE_MAX, type DoctorFiltersState } from "./doctor-search"

export type ParamUpdates = Record<string, string | null>

interface DoctorFiltersProps {
  filters: DoctorFiltersState
  onChange: (updates: ParamUpdates) => void
  className?: string
}

const ALL = "__all__"

export function DoctorFilters({ filters, onChange, className }: DoctorFiltersProps) {
  const districts = filters.city ? getDistricts(filters.city) : []

  function toggleSpecialty(id: string, checked: boolean) {
    const next = checked ? [...filters.specialty, id] : filters.specialty.filter((s) => s !== id)
    onChange({ specialty: next.length ? next.join(",") : null })
  }

  return (
    <div className={cn("space-y-1", className)}>
      <FilterGroup title="Mutaxassislik">
        <div className="space-y-3">
          {serviceCategories
            .filter((cat) => !filters.category || filters.category === cat.id)
            .map((cat) => (
            <div key={cat.id}>
              {!filters.category && (
                <p className="mb-1 px-2 text-xs font-medium tracking-wide text-faint uppercase">{cat.label}</p>
              )}
              <ul className="grid gap-0.5">
                {specialties.filter((s) => s.category === cat.id).map((s) => {
            const checked = filters.specialty.includes(s.id)
            const id = `spec-${s.id}`
            return (
              <li key={s.id}>
                <label
                  htmlFor={id}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 text-sm transition-colors hover:bg-secondary",
                    checked && "font-medium text-foreground",
                  )}
                >
                  <Checkbox id={id} checked={checked} onCheckedChange={(c) => toggleSpecialty(s.id, c)} />
                  <SpecialtyIcon id={s.id} className="size-4 text-faint" />
                  <span className="font-medium">{s.name}</span>
                </label>
              </li>
            )
          })}
        </ul>
            </div>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Hudud">
        <div className="space-y-2">
          <Select
            value={filters.city || ALL}
            onValueChange={(v) => onChange({ city: v && v !== ALL ? String(v) : null, district: null })}
            items={[{ value: ALL, label: "Barcha shaharlar" }, ...cities.map((c) => ({ value: c, label: c }))]}
          >
            <SelectTrigger className="w-full" aria-label="Shahar">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Barcha shaharlar</SelectItem>
              {cities.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={filters.district || ALL}
            disabled={!filters.city}
            onValueChange={(v) => onChange({ district: v && v !== ALL ? String(v) : null })}
            items={[{ value: ALL, label: "Barcha tumanlar" }, ...districts.map((d) => ({ value: d, label: d }))]}
          >
            <SelectTrigger className="w-full" aria-label="Tuman">
              <SelectValue placeholder={filters.city ? "Barcha tumanlar" : "Avval shaharni tanlang"} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Barcha tumanlar</SelectItem>
              {districts.map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </FilterGroup>

      <FilterGroup title="Muassasa turi">
        <Select
          value={filters.type || ALL}
          onValueChange={(v) => onChange({ type: v && v !== ALL ? String(v) : null })}
          items={[{ value: ALL, label: "Barchasi" }, ...institutionTypes.map((t) => ({ value: t.value, label: t.label }))]}
        >
          <SelectTrigger className="w-full" aria-label="Muassasa turi">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Barchasi</SelectItem>
            {institutionTypes.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          <ChoiceChip active={!filters.ownership} onClick={() => onChange({ ownership: null })}>
            Barchasi
          </ChoiceChip>
          <ChoiceChip active={filters.ownership === "private"} onClick={() => onChange({ ownership: "private" })}>
            Xususiy
          </ChoiceChip>
          <ChoiceChip active={filters.ownership === "state"} onClick={() => onChange({ ownership: "state" })}>
            Davlat
          </ChoiceChip>
        </div>
      </FilterGroup>

      <FilterGroup title="Tajriba">
        <div role="radiogroup" aria-label="Tajriba" className="grid grid-cols-2 gap-1.5">
          {[
            { v: 0, l: "Farqi yo‘q" },
            { v: 5, l: "5+ yil" },
            { v: 10, l: "10+ yil" },
            { v: 15, l: "15+ yil" },
          ].map((o) => (
            <ChoiceChip
              key={o.v}
              radio
              active={filters.exp === o.v}
              onClick={() => onChange({ exp: o.v ? String(o.v) : null })}
            >
              {o.l}
            </ChoiceChip>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Reyting">
        <div role="radiogroup" aria-label="Reyting" className="grid grid-cols-2 gap-1.5">
          {[
            { v: 0, l: "Barchasi" },
            { v: 4.5, l: "4.5 va yuqori" },
            { v: 4.7, l: "4.7 va yuqori" },
            { v: 4.8, l: "4.8 va yuqori" },
          ].map((o) => (
            <ChoiceChip
              key={o.v}
              radio
              active={filters.rating === o.v}
              onClick={() => onChange({ rating: o.v ? String(o.v) : null })}
            >
              {o.l}
            </ChoiceChip>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Narx oralig‘i">
        <PriceRange
          key={`${filters.minPrice}-${filters.maxPrice}`}
          min={filters.minPrice}
          max={filters.maxPrice}
          onCommit={(lo, hi) =>
            onChange({ minPrice: lo > 0 ? String(lo) : null, maxPrice: hi < PRICE_MAX ? String(hi) : null })
          }
        />
      </FilterGroup>

      <FilterGroup title="Qo‘shimcha" last>
        <div className="space-y-3">
          <ToggleRow
            id="f-online"
            label="Online konsultatsiya"
            checked={filters.online}
            onChange={(c) => onChange({ online: c ? "1" : null })}
          />
          <ToggleRow
            id="f-today"
            label="Bugun qabul mavjud"
            checked={filters.today}
            onChange={(c) => onChange({ today: c ? "1" : null })}
          />
        </div>
      </FilterGroup>
    </div>
  )
}

function FilterGroup({ title, children, last }: { title: string; children: React.ReactNode; last?: boolean }) {
  return (
    <fieldset className={cn("py-4", !last && "border-b border-border")}>
      <legend className="sr-only">{title}</legend>
      <p className="mb-3 text-sm font-semibold text-foreground" aria-hidden>
        {title}
      </p>
      {children}
    </fieldset>
  )
}

function ChoiceChip({
  active,
  onClick,
  children,
  radio,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
  radio?: boolean
}) {
  return (
    <button
      type="button"
      role={radio ? "radio" : undefined}
      aria-checked={radio ? active : undefined}
      aria-pressed={radio ? undefined : active}
      onClick={onClick}
      className={cn(
        "h-9 rounded-full border px-3 text-[13px] font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
        active
          ? "border-black bg-black text-white"
          : "border-border bg-white text-neutral-600 hover:border-neutral-400 hover:text-foreground",
      )}
    >
      {children}
    </button>
  )
}

function ToggleRow({
  id,
  label,
  checked,
  onChange,
}: {
  id: string
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center justify-between gap-3 text-sm font-medium">
      {label}
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </label>
  )
}

function PriceRange({ min, max, onCommit }: { min: number; max: number; onCommit: (lo: number, hi: number) => void }) {
  const [value, setValue] = useState<number[]>([min, max])
  return (
    <div>
      <div className="mb-4 flex items-center justify-between text-sm">
        <span className="rounded-full bg-secondary px-3 py-1 font-medium tabular-nums">
          {value[0] === 0 ? "Bepul" : formatPrice(value[0])}
        </span>
        <span className="text-faint">—</span>
        <span className="rounded-full bg-secondary px-3 py-1 font-medium tabular-nums">
          {value[1] >= PRICE_MAX ? `${formatPrice(PRICE_MAX)}+` : formatPrice(value[1])}
        </span>
      </div>
      <Slider
        min={0}
        max={PRICE_MAX}
        step={10_000}
        value={value}
        onValueChange={(v) => setValue(Array.isArray(v) ? [...v] : [v, v])}
        onValueCommitted={(v) => {
          const arr = Array.isArray(v) ? v : [v, v]
          onCommit(arr[0], arr[1])
        }}
        aria-label="Narx oralig‘i"
        className="px-1"
      />
      <p className="mt-3 text-xs text-muted-foreground">
        Davlat muassasalarida ayrim qabullar bepul — minimal narxni 0 da qoldiring.
      </p>
    </div>
  )
}
