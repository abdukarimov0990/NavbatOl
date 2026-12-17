"use client"

import { useRouter } from "next/navigation"
import { useId, useMemo, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { addDays } from "date-fns"
import { ArrowRight, Building2, CalendarDays, Landmark, MapPin, Search, UserRound, X, type LucideIcon } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SpecialtyIcon } from "@/components/shared/SpecialtyIcon"
import { specialties, getSpecialtyName } from "@/data/specialties"
import { doctors, providerName } from "@/data/doctors"
import { clinics, institutionTypes } from "@/data/clinics"
import { placeOptions } from "@/data/locations"
import { useNow } from "@/hooks/useToday"
import { formatDayMonth, formatRelativeDay, toISODate } from "@/lib/schedule"
import { cn, matches } from "@/lib/utils"
import type { SpecialtyId } from "@/types"

interface Suggestion {
  key: string
  label: string
  sublabel?: string
  icon: React.ReactNode
}

interface SuggestionGroup {
  label: string
  items: Suggestion[]
}

type QuerySelection =
  | { kind: "specialty"; id: SpecialtyId; label: string }
  | { kind: "doctor"; slug: string; label: string }
  | { kind: "clinic"; slug: string; label: string }


const iconBox = (node: React.ReactNode) => (
  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-neutral-700">{node}</span>
)

const ANY = "any"

/**
 * App-style search: one large white pill with grouped autocomplete
 * (specialties, doctors, institutions) and a row of compact filter pills.
 */
export function SearchWidget() {
  const router = useRouter()
  const now = useNow()

  const [query, setQuery] = useState("")
  const [querySel, setQuerySel] = useState<QuerySelection | null>(null)
  const [place, setPlace] = useState(ANY)
  const [type, setType] = useState(ANY)
  const [date, setDate] = useState(ANY)

  const groups = useMemo<SuggestionGroup[]>(() => {
    const q = query.trim()
    const specs = (q ? specialties.filter((s) => matches([s.name, s.plural, s.description], q)) : specialties.slice(0, 6)).slice(0, 5)
    const docs = q
      ? doctors.filter((d) => matches([d.fullName, getSpecialtyName(d.specialty)], q)).slice(0, 4)
      : []
    const insts = q ? clinics.filter((c) => matches([c.name, c.district], q)).slice(0, 3) : []
    return [
      {
        label: q ? "Mutaxassisliklar" : "Ommabop mutaxassisliklar",
        items: specs.map((s) => ({
          key: `specialty:${s.id}`,
          label: s.name,
          sublabel: s.description,
          icon: iconBox(<SpecialtyIcon id={s.id} className="size-4" />),
        })),
      },
      {
        label: "Mutaxassislar",
        items: docs.map((d) => ({
          key: `doctor:${d.slug}`,
          label: providerName(d),
          sublabel: `${getSpecialtyName(d.specialty)} · ${d.city}, ${d.district}`,
          icon: iconBox(<UserRound className="size-4" />),
        })),
      },
      {
        label: "Ish joylari",
        items: insts.map((c) => ({
          key: `clinic:${c.slug}`,
          label: c.name,
          sublabel: `${c.city}, ${c.district}`,
          icon: iconBox(c.ownership === "state" ? <Landmark className="size-4" /> : <Building2 className="size-4" />),
        })),
      },
    ].filter((g) => g.items.length > 0)
  }, [query])

  function selectQuery(key: string) {
    const [kind, value] = key.split(":")
    if (kind === "specialty") {
      const label = getSpecialtyName(value)
      setQuerySel({ kind, id: value as SpecialtyId, label })
      setQuery(label)
    } else if (kind === "doctor") {
      const d = doctors.find((x) => x.slug === value)
      if (!d) return
      router.push(`/doctors/${d.slug}`)
      setQuerySel({ kind, slug: value, label: providerName(d) })
      setQuery(providerName(d))
    } else if (kind === "clinic") {
      const c = clinics.find((x) => x.slug === value)
      if (!c) return
      router.push(`/clinics/${c.slug}`)
      setQuerySel({ kind, slug: value, label: c.name })
      setQuery(c.name)
    }
  }

  const placeItems = useMemo(
    () => [{ value: ANY, label: "Barcha hududlar" }, ...placeOptions.map((p) => ({ value: p.label, label: p.label }))],
    [],
  )
  const typeItems = useMemo(
    () => [{ value: ANY, label: "Barcha muassasalar" }, ...institutionTypes.map((t) => ({ value: t.value, label: t.label }))],
    [],
  )
  const dateItems = useMemo(() => {
    const base: { value: string; label: string }[] = [{ value: ANY, label: "Istalgan sana" }]
    if (!now) return base
    for (let i = 0; i < 14; i++) {
      const d = addDays(now, i)
      const rel = formatRelativeDay(d, now)
      base.push({ value: toISODate(d), label: i < 2 ? `${rel}, ${formatDayMonth(d)}` : rel })
    }
    return base
  }, [now])

  function submit() {
    if (querySel?.kind === "doctor") return router.push(`/doctors/${querySel.slug}`)
    if (querySel?.kind === "clinic") return router.push(`/clinics/${querySel.slug}`)
    const params = new URLSearchParams()
    if (querySel?.kind === "specialty") params.set("specialty", querySel.id)
    else if (query.trim()) params.set("q", query.trim())
    const p = place !== ANY ? placeOptions.find((x) => x.label === place) : undefined
    if (p) {
      params.set("city", p.city)
      if (p.district) params.set("district", p.district)
    }
    if (type !== ANY) params.set("type", type)
    if (date !== ANY) params.set("date", date)
    const qs = params.toString()
    router.push(qs ? `/doctors?${qs}` : "/doctors")
  }

  return (
    <form
      role="search"
      aria-label="Mutaxassis va muassasalarni qidirish"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <Autocomplete
        value={query}
        onValueChange={(v) => {
          setQuery(v)
          setQuerySel(null)
        }}
        groups={groups}
        onSelect={selectQuery}
      />
      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
        <FilterPill icon={MapPin} label="Hudud" value={place} items={placeItems} onChange={setPlace} />
        <FilterPill icon={Building2} label="Muassasa turi" value={type} items={typeItems} onChange={setType} />
        <FilterPill icon={CalendarDays} label="Sana" value={date} items={dateItems} onChange={setDate} />
      </div>
    </form>
  )
}

function FilterPill({
  icon: Icon,
  label,
  value,
  items,
  onChange,
}: {
  icon: LucideIcon
  label: string
  value: string
  items: { value: string; label: string }[]
  onChange: (v: string) => void
}) {
  const active = value !== ANY
  return (
    <Select items={items} value={value} onValueChange={(v) => onChange((v as string) ?? ANY)}>
      <SelectTrigger
        aria-label={label}
        className={cn(
          "h-10! w-auto shrink-0 gap-2 rounded-full! px-4! text-[14px]",
          active ? "border-black bg-black text-white [&_svg]:text-white!" : "border-border bg-white text-neutral-600",
        )}
      >
        <Icon className="size-4" aria-hidden />
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} align="start" className="max-h-72 min-w-56">
        {items.map((t) => (
          <SelectItem key={t.value} value={t.value}>
            {t.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

interface AutocompleteProps {
  value: string
  onValueChange: (v: string) => void
  groups: SuggestionGroup[]
  onSelect: (key: string) => void
}

/** Accessible combobox (ARIA 1.2) inside the big pill, with grouped keyboard-navigable suggestions. */
function Autocomplete({ value, onValueChange, groups, onSelect }: AutocompleteProps) {
  const id = useId()
  const listId = `${id}-list`
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const flat = groups.flatMap((g) => g.items)

  function choose(key: string) {
    onSelect(key)
    setOpen(false)
    setActive(-1)
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setOpen(true)
      setActive((a) => (flat.length ? (a + 1) % flat.length : -1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setOpen(true)
      setActive((a) => (flat.length ? (a <= 0 ? flat.length - 1 : a - 1) : -1))
    } else if (e.key === "Enter" && open && active >= 0 && flat[active]) {
      e.preventDefault()
      choose(flat[active].key)
    } else if (e.key === "Escape" && open) {
      e.preventDefault()
      setOpen(false)
      setActive(-1)
    }
  }

  let index = -1

  return (
    <div
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setOpen(false)
          setActive(-1)
        }
      }}
    >
      <div className="flex h-16 items-center gap-3 rounded-full border border-border bg-white pr-2 pl-6 transition-shadow focus-within:border-neutral-300 focus-within:shadow-card-hover">
        <Search className="size-6 shrink-0 text-neutral-400" strokeWidth={1.75} aria-hidden />
        <label htmlFor={`${id}-input`} className="sr-only">
          Mutaxassis ismi, sohasi yoki ish joyi
        </label>
        <input
          ref={inputRef}
          id={`${id}-input`}
          type="text"
          role="combobox"
          autoComplete="off"
          enterKeyHint="search"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && active >= 0 ? `${id}-opt-${active}` : undefined}
          value={value}
          placeholder="Mutaxassis ismi, sohasi va ish joyi bo‘yicha…"
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onValueChange(e.target.value)
            setOpen(true)
            setActive(-1)
          }}
          onKeyDown={onKeyDown}
          className="h-full min-w-0 flex-1 truncate bg-transparent text-[17px] text-foreground outline-none placeholder:text-neutral-400"
        />
        {value && (
          <button
            type="button"
            aria-label="Qidiruvni tozalash"
            onClick={() => {
              onValueChange("")
              inputRef.current?.focus()
            }}
            className="flex size-8 shrink-0 items-center justify-center rounded-full text-neutral-400 hover:bg-secondary hover:text-foreground"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
        <button
          type="submit"
          aria-label="Qidirish"
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-black text-white transition-colors hover:bg-neutral-800"
        >
          <ArrowRight className="size-5" aria-hidden />
        </button>
      </div>

      <AnimatePresence>
        {open && flat.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.14 }}
            className="absolute top-full right-0 left-0 z-30 mt-2 overflow-hidden rounded-3xl border border-border bg-white shadow-float"
          >
            <ul id={listId} role="listbox" aria-label="Qidiruv takliflari" className="max-h-[360px] overflow-y-auto p-2">
              {groups.map((group) => (
                <li key={group.label} role="presentation">
                  <p className="px-3 pt-2 pb-1 text-xs font-medium text-faint">{group.label}</p>
                  <ul role="group" aria-label={group.label}>
                    {group.items.map((item) => {
                      index++
                      const i = index
                      return (
                        <li
                          key={item.key}
                          id={`${id}-opt-${i}`}
                          role="option"
                          aria-selected={active === i}
                          onMouseDown={(e) => e.preventDefault()}
                          onMouseEnter={() => setActive(i)}
                          onClick={() => choose(item.key)}
                          className={cn(
                            "flex cursor-pointer items-center gap-3 rounded-2xl px-2.5 py-2 text-sm",
                            active === i ? "bg-secondary" : "hover:bg-secondary/70",
                          )}
                        >
                          {item.icon}
                          <span className="min-w-0">
                            <span className="block truncate font-medium text-foreground">{item.label}</span>
                            {item.sublabel && (
                              <span className="block truncate text-xs text-muted-foreground">{item.sublabel}</span>
                            )}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
