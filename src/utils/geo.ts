import { formatNumber } from './format'

export interface Point {
  latitude: number
  longitude: number
}

const EARTH_RADIUS_KM = 6371

const toRadians = (degrees: number) => (degrees * Math.PI) / 180

// Distancia en línea recta entre dos puntos, en km, con la fórmula del haversine.
// Tiene en cuenta que la Tierra es (casi) una esfera: dos puntos separados 1° de longitud
// están a 111 km en el ecuador, pero a unos 80 km en el norte de España.
// Es la distancia "en avión", no por carretera, pero sirve para ordenar por cercanía.
export function distanceKm(a: Point, b: Point): number {
  const dLat = toRadians(b.latitude - a.latitude)
  const dLon = toRadians(b.longitude - a.longitude)
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRadians(a.latitude)) * Math.cos(toRadians(b.latitude)) * Math.sin(dLon / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h))
}

// "a 850 m", "a 3,2 km" o "a 120 km"
export function formatDistance(km: number): string {
  if (km < 1) return `a ${formatNumber(Math.round(km * 100) * 10, 0)} m`
  if (km < 10) return `a ${formatNumber(km, 1)} km`
  return `a ${formatNumber(km, 0)} km`
}
