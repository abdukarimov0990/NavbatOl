import type { Metadata, Viewport } from "next"
import { Poppins } from "next/font/google"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"
import { MobileNavigation } from "@/components/layout/MobileNavigation"
import { AuthModal } from "@/components/auth/AuthModal"
import { StoreHydrator } from "@/components/shared/StoreHydrator"
import "./globals.css"

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL("https://onlinenavbat.uz"),
  title: {
    default: "Online Navbat — navbatni online oling",
    template: "%s | Online Navbat",
  },
  description:
    "Shifokorlar, klinikalar, sartaroshxonalar va go‘zallik salonlarini toping. O‘zingizga qulay vaqtni tanlang va navbatingizni online band qiling.",
  applicationName: "Online Navbat",
  keywords: ["shifokor", "sartarosh", "go‘zallik saloni", "navbat", "klinika", "poliklinika", "online navbat", "Toshkent", "O‘zbekiston"],
  openGraph: {
    type: "website",
    locale: "uz_UZ",
    siteName: "Online Navbat",
    title: "Online Navbat — navbatni online oling",
    description: "Shifokorlar va tibbiyot muassasalariga online navbat olish platformasi.",
  },
}

export const viewport: Viewport = {
  themeColor: "#F4F5F9",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uz" className={`${poppins.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-lg bg-white px-4 py-2 font-medium shadow focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Asosiy kontentga o‘tish
        </a>
        <TooltipProvider>
          <Navbar />
          <main id="main" className="flex-1 pb-[84px] lg:pb-0">
            {children}
          </main>
          <Footer />
          <MobileNavigation />
          <AuthModal />
        </TooltipProvider>
        <StoreHydrator />
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  )
}
