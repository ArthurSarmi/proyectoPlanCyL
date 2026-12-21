import {
  BookOpen,
  Calendar,
  Clapperboard,
  Landmark,
  Music,
  Palette,
  Sparkles,
  Theater,
  Wrench,
} from 'lucide-react'

const ICON_MAP = {
  music: Music,
  drama: Theater,
  palette: Palette,
  clapperboard: Clapperboard,
  sparkles: Sparkles,
  wrench: Wrench,
  'book-open': BookOpen,
  landmark: Landmark,
  calendar: Calendar,
}

export default function CategoryIcon({ name, className = 'h-4 w-4' }) {
  const IconComponent = ICON_MAP[name] || Calendar
  return <IconComponent className={className} aria-hidden="true" />
}
