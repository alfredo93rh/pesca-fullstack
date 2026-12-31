import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router'
import type { SpotType } from '../types'
import { SPOT_TYPE_LABELS } from '../utils/labels'
import { SORT_OPTIONS } from '../utils/spotFilters'
import type { SpotFilters, SpotSort } from '../utils/spotFilters'

export type SpotView = 'lista' | 'mapa'

// Tipos de sitio válidos, sacados de las etiquetas (así no hay que repetir la lista)
const SPOT_TYPES = Object.keys(SPOT_TYPE_LABELS) as SpotType[]

// Custom hook con los filtros de Mis zonas guardados en la URL (ver docs/hooks.md).
//   /?q=concha&tipo=playa&orden=recientes&vista=mapa
// Funciona como un useState, pero el valor vive en los parámetros de búsqueda de la URL:
// al volver atrás desde una zona se recuperan los filtros, y el enlace se puede guardar.
// Los valores que no se reconocen (?tipo=rio) se ignoran.
export function useSpotFilters() {
  const [params, setParams] = useSearchParams()

  const search = params.get('q') ?? ''
  const typeParam = params.get('tipo')
  const type = SPOT_TYPES.includes(typeParam as SpotType) ? (typeParam as SpotType) : null
  const sortParam = params.get('orden')
  const sort: SpotSort = SORT_OPTIONS.includes(sortParam as SpotSort) ? (sortParam as SpotSort) : 'nombre'
  const view: SpotView = params.get('vista') === 'mapa' ? 'mapa' : 'lista'

  // Último cambio de la URL que todavía no se ha pintado. React Router aplica los cambios
  // de la URL como una "transición" (con poca prioridad), así que si el usuario cambia dos
  // filtros muy seguidos, el segundo podría partir de la URL de antes del primero y
  // deshacerlo. Guardando aquí el último cambio, el siguiente parte siempre de él.
  const pending = useRef<URLSearchParams | null>(null)
  useEffect(() => {
    // En cuanto la URL ya tiene ese cambio, deja de hacer falta
    if (pending.current?.toString() === params.toString()) pending.current = null
  }, [params])

  const update = useCallback(
    (change: (next: URLSearchParams) => void) => {
      const next = new URLSearchParams(pending.current ?? params)
      change(next)
      pending.current = next
      // replace: cambiar un filtro no crea una entrada nueva en el historial del navegador
      setParams(next, { replace: true })
    },
    [params, setParams],
  )

  // Cambia un parámetro (o lo quita si vuelve a su valor por defecto)
  const setParam = useCallback(
    (key: string, value: string | null) =>
      update((next) => {
        if (value === null || value === '') next.delete(key)
        else next.set(key, value)
      }),
    [update],
  )

  const setSearch = useCallback((value: string) => setParam('q', value), [setParam])
  const setType = useCallback((value: SpotType | null) => setParam('tipo', value), [setParam])
  const setSort = useCallback((value: SpotSort) => setParam('orden', value === 'nombre' ? null : value), [setParam])
  const setView = useCallback((value: SpotView) => setParam('vista', value === 'mapa' ? 'mapa' : null), [setParam])

  // Quita el buscador, el tipo y el orden, pero deja la vista (lista o mapa)
  const clearFilters = useCallback(
    () => update((next) => ['q', 'tipo', 'orden'].forEach((key) => next.delete(key))),
    [update],
  )

  // useMemo: el objeto de filtros solo cambia si cambia algún valor
  const filters = useMemo<SpotFilters>(() => ({ search, type, sort }), [search, type, sort])
  const hasFilters = search.trim() !== '' || type !== null || sort !== 'nombre'

  return { filters, view, hasFilters, setSearch, setType, setSort, setView, clearFilters }
}
