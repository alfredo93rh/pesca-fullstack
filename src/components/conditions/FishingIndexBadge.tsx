import type { FishingLevel } from '../../types'
import { FISHING_LEVEL_LABELS } from '../../utils/labels'

const COLORS: Record<FishingLevel, string> = {
  buena: 'bg-green-100 text-green-800 border-green-300',
  regular: 'bg-amber-100 text-amber-800 border-amber-300',
  mala: 'bg-red-100 text-red-800 border-red-300',
}

interface FishingIndexBadgeProps {
  level: FishingLevel
}

// Etiqueta de color con la valoración del índice de pesca
export function FishingIndexBadge({ level }: FishingIndexBadgeProps) {
  return (
    <span className={`inline-block rounded-full border px-3 py-1 text-sm font-semibold ${COLORS[level]}`}>
      Pesca: {FISHING_LEVEL_LABELS[level]}
    </span>
  )
}
