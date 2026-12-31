import type { BestHoursRating, FishingLevel, PressureTrend, SpotType } from '../types'

// Textos para mostrar al usuario a partir de los valores internos de la API
export const SPOT_TYPE_LABELS: Record<SpotType, string> = {
  playa: 'Playa',
  espigon: 'Espigón',
  roca: 'Roca',
}

export const FISHING_LEVEL_LABELS: Record<FishingLevel, string> = {
  buena: 'Buena',
  regular: 'Regular',
  mala: 'Mala',
}

export const PRESSURE_TREND_LABELS: Record<PressureTrend, string> = {
  sube: 'subiendo',
  baja: 'bajando',
  estable: 'estable',
}

export const BEST_HOURS_RATING_LABELS: Record<BestHoursRating, string> = {
  'muy buena': 'Muy buena',
  buena: 'Buena',
  aceptable: 'Aceptable',
}
