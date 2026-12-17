# Online Navbat — online navbat olish platformasi (MVP frontend)

Online Navbat is an Uzbek-language demo of a unified appointment booking platform for private clinics,
state polyclinics and hospitals, laboratories and diagnostic centers.

> **Demo only.** All doctors, institutions, reviews and schedules are fictional. Bookings, favorites and
> the login session are stored in the browser's `localStorage`; nothing is sent to a real institution.
> The demo OTP code is **123456**.

## Stack

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui (Base UI) ·
Lucide · React Hook Form + Zod · Zustand (persisted) · date-fns · Motion · Sonner

## Running

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Homepage: hero, search with autocomplete, specialties, featured doctors/clinics, state institutions |
| `/doctors` | Doctor directory with URL-driven filters, sorting, grid/list view, load more |
| `/doctors/[slug]` | Doctor profile with booking sidebar |
| `/clinics` | Institution directory with filters and a demo map view |
| `/clinics/[slug]` | Institution profile, doctors, availability, reviews, contacts |
| `/booking/[doctorId]` | Multi-step booking wizard (accepts `?type=&date=&time=`) |
| `/booking/success` | Printable confirmation (`?id=`) |
| `/appointments` | My appointments: tabs, details, cancel, print |
| `/favorites` | Saved doctors and clinics |

## Structure

```
src/
  app/              routes (App Router)
  components/
    ui/             shadcn/ui primitives
    layout/         Navbar, Footer, MobileNavigation, Logo
    home/ doctors/ clinics/ booking/ ...   feature components
    shared/         cards' building blocks: Rating, FavoriteButton, SafeImage, badges, skeletons
  data/             mock data (doctors, clinics, specialties, locations, reviews)
  hooks/            Zustand stores (favorites, appointments, auth), useNow, useDebounce
  lib/              utils, schedule logic, validations, mock booking
  types/            shared TypeScript types
```

### Notes on the demo schedule

Doctor availability is stored as **day offsets from today** (`availableDays`) so the demo never goes stale.
Some slots are deterministically marked as taken by other patients; past slots for today and slots the user
already booked are disabled. Anything that depends on the current date renders after hydration
(`useNow()`), which keeps server and client HTML identical under Cache Components.

Photos are stored locally in `public/images` (sourced from Unsplash) and every image has a fallback.
