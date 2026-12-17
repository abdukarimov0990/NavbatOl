import {
  Activity,
  Baby,
  Brain,
  Ear,
  Eye,
  FlaskConical,
  HeartPulse,
  type LucideIcon,
  ScanFace,
  Smile,
  Stethoscope,
  Venus,
  Droplets,
  Scissors,
  WandSparkles,
  Sparkles,
  Hand,
  Flower2,
  Brush,
} from "lucide-react"
import type { SpecialtyId } from "@/types"

export const specialtyIcons: Record<SpecialtyId, LucideIcon> = {
  terapevt: Stethoscope,
  kardiolog: HeartPulse,
  pediatr: Baby,
  stomatolog: Smile,
  nevrolog: Brain,
  dermatolog: ScanFace,
  oftalmolog: Eye,
  ginekolog: Venus,
  lor: Ear,
  urolog: Droplets,
  endokrinolog: Activity,
  laboratoriya: FlaskConical,
  sartarosh: Scissors,
  stilist: WandSparkles,
  kosmetolog: Sparkles,
  manikyur: Hand,
  massaj: Flower2,
  vizajist: Brush,
}

export function SpecialtyIcon({ id, className }: { id: SpecialtyId; className?: string }) {
  const Icon = specialtyIcons[id] ?? Stethoscope
  return <Icon className={className} aria-hidden />
}
