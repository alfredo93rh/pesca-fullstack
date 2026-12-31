import type { Spot, SpotType } from '../types'
import { distanceKm } from './geo'
import type { Point } from './geo'

// Filtros y orden de la lista de Mis zonas (bonus "Filtros y ordenación").
// Funciones puras: reciben datos y devuelven datos, sin estado ni React,
// así se pueden probar fácilmente y usarlas desde cualquier sitio.

export const SORT_OPTIONS = ['nombre', 'recientes', 'cerca'] as const
export type SpotSort = (typeof SORT_OPTIONS)[number]

export const SORT_LABELS: Record<SpotSort, string> = {
  nombre: 'Nombre (A-Z)',
  recientes: 'Más recientes',
  cerca: 'Más cerca de mí',
}

export interface SpotFilters {
  search: string // Texto del buscador
  type: SpotType | null // null: todos los tipos
  sort: SpotSort
}

// Zona con la distancia hasta el usuario, si se conoce su ubicación
export interface SpotWithDistance {
  spot: Spot
  distanceKm: number | null
}

// Quita tildes y mayúsculas para comparar: "espigon" encuentra "Espigón"
export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}

export function filterAndSortSpots(spots: Spot[], filters: SpotFilters, origin: Point | null = null): SpotWithDistance[] {
  const search = normalizeText(filters.search)

  const result = spots
    .filter((spot) => filters.type === null || spot.type === filters.type)
    .filter((spot) => normalizeText(spot.name).includes(search))
    .map((spot) => ({ spot, distanceKm: origin ? distanceKm(origin, spot) : null }))

  const byName = (a: SpotWithDistance, b: SpotWithDistance) => a.spot.name.localeCompare(b.spot.name, 'es')

  if (filters.sort === 'recientes') {
    // Las fechas ISO ("2026-12-31T10:00:00.000Z") se pueden comparar como texto
    return result.sort((a, b) => b.spot.createdAt.localeCompare(a.spot.createdAt) || byName(a, b))
  }
  if (filters.sort === 'cerca' && origin) {
    return result.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0) || byName(a, b))
  }
  // Por nombre (también "cerca" mientras no se sabe dónde está el usuario)
  return result.sort(byName)
}
