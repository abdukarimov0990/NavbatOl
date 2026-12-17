"use client"

import { Star } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { institutionTypes } from "@/data/clinics"
import { locations } from "@/data/locations"
import { specialties } from "@/data/specialties"
import { cn } from "@/lib/utils"
import type { ClinicFilterValues } from "./clinic-filters"

type Patch = Partial<Record<string, string | null>>

interface ClinicFiltersProps {
  filters: ClinicFilterValues
  onChange: (patch: Patch) => void
  className?: string
}

const ALL = "__all"

function FilterSelect({
  id,
  label,
  value,
  onChange,
  options,
  allLabel,
  disabled,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string | null) => void
  options: { value: string; label: string }[]
  allLabel: string
  disabled?: boolean
}) {
  const items = [{ value: ALL, label: allLabel }, ...options]
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label}
      </label>
      <Select
        items={items}
        value={value || ALL}
        disabled={disabled}
        onValueChange={(v) => onChange(!v || v === ALL ? null : String(v))}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

const ratingOptions = [0, 4, 4.5, 4.8]

export function ClinicFilters({ filters, onChange, className }: ClinicFiltersProps) {
  const regionLocation = locations.find((l) => l.region === filters.region)
  const cityOptions = (regionLocation ? [regionLocation] : locations).map((l) => ({ value: l.city, label: l.city }))
  const cityLocation = locations.find((l) => l.city === filters.city)
  const districtOptions = (cityLocation?.districts ?? []).map((d) => ({ value: d, label: d }))

  return (
    <div className={cn("space-y-6", className)}>
      <fieldset>
        <legend className="mb-2.5 text-sm font-medium">Muassasa turi</legend>
        <div className="space-y-1">
          {[{ value: "", label: "Barchasi" }, ...institutionTypes].map((t) => {
            const active = filters.type === t.value
            return (
              <label
                key={t.value || "all"}
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm transition-colors",
                  active ? "bg-secondary font-medium text-foreground" : "text-neutral-600 hover:bg-secondary",
                )}
              >
                <input
                  type="radio"
                  name="clinic-type"
                  className="size-4 accent-primary"
                  checked={active}
                  onChange={() => onChange({ type: t.value || null })}
                />
                {t.label}
              </label>
            )
          })}
        </div>
      </fieldset>

      <div className="space-y-4 border-t pt-6">
        <FilterSelect
          id="f-region"
          label="Viloyat"
          value={filters.region}
          allLabel="Barcha viloyatlar"
          options={locations.map((l) => ({ value: l.region, label: l.region }))}
          onChange={(v) => onChange({ region: v, city: null, district: null })}
        />
        <FilterSelect
          id="f-city"
          label="Shahar"
          value={filters.city}
          allLabel="Barcha shaharlar"
          options={cityOptions}
          onChange={(v) => {
            const loc = locations.find((l) => l.city === v)
            onChange({ city: v, district: null, ...(loc ? { region: loc.region } : {}) })
          }}
        />
        <FilterSelect
          id="f-district"
          label="Tuman"
          value={filters.district}
          allLabel={filters.city ? "Barcha tumanlar" : "Avval shaharni tanlang"}
          options={districtOptions}
          disabled={!filters.city}
          onChange={(v) => onChange({ district: v })}
        />
      </div>

      <fieldset className="border-t pt-6">
        <legend className="mb-2.5 text-sm font-medium">Reyting</legend>
        <div className="grid grid-cols-2 gap-1.5">
          {ratingOptions.map((r) => {
            const active = filters.rating === r
            return (
              <button
                key={r}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ rating: r ? String(r) : null })}
                className={cn(
                  "inline-flex h-9 items-center justify-center gap-1 rounded-full border text-sm font-medium transition-colors",
                  active ? "border-black bg-black text-white" : "border-border bg-white text-neutral-600 hover:bg-secondary",
                )}
              >
                {r ? (
                  <>
                    <Star className="size-3.5 fill-warning text-warning" aria-hidden />
                    {r}+
                  </>
                ) : (
                  "Barchasi"
                )}
              </button>
            )
          })}
        </div>
      </fieldset>

      <div className="border-t pt-6">
        <FilterSelect
          id="f-specialty"
          label="Mutaxassislik"
          value={filters.specialty}
          allLabel="Barcha mutaxassisliklar"
          options={specialties.map((s) => ({ value: s.id, label: s.name }))}
          onChange={(v) => onChange({ specialty: v })}
        />
      </div>

      <div className="space-y-4 border-t pt-6">
        <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
          <span>
            <span className="block font-medium">Bugun ishlaydi</span>
            <span className="text-xs text-muted-foreground">Bugungi ish kuni bo‘yicha</span>
          </span>
          <Switch checked={filters.open} onCheckedChange={(c) => onChange({ open: c ? "1" : null })} />
        </label>
        <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
          <span>
            <span className="block font-medium">Navbat mavjud</span>
            <span className="text-xs text-muted-foreground">Yaqin 3 kun ichida bo‘sh vaqt</span>
          </span>
          <Switch checked={filters.available} onCheckedChange={(c) => onChange({ available: c ? "1" : null })} />
        </label>
      </div>
    </div>
  )
}
