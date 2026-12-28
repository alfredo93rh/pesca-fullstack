import { useCallback } from 'react'
import { api } from '../api/client'
import type { Spot, SpotConditions } from '../types'
import { useApi } from './useApi'

// Lista de todas las zonas: GET /api/v1/spots
// api.getSpots ya es una función estable (está definida fuera de cualquier componente).
export function useSpots() {
  const { data, ...rest } = useApi<Spot[]>(api.getSpots)
  return { spots: data ?? [], ...rest }
}

// Una zona concreta: GET /api/v1/spots/:id
export function useSpot(id: string) {
  // useCallback mantiene la misma función mientras no cambie el id.
  // Sin él, useApi vería una función nueva en cada render y repetiría la petición.
  const fetchSpot = useCallback(() => api.getSpot(id), [id])
  const { data, ...rest } = useApi<Spot>(fetchSpot)
  return { spot: data, ...rest }
}

// Condiciones e índice de pesca de una zona: GET /api/v1/spots/:id/conditions
export function useSpotConditions(id: string) {
  const fetchConditions = useCallback(() => api.getSpotConditions(id), [id])
  const { data, ...rest } = useApi<SpotConditions>(fetchConditions)
  return { conditions: data, ...rest }
}
