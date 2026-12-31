import type { WindUnit } from '../context/PreferencesContext'

// Funciones de ayuda para mostrar los datos con formato

const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO']

// Convierte grados (0-360) en punto cardinal: 0 → N, 90 → E, 225 → SO…
export function degreesToCompass(degrees: number): string {
  const index = Math.round((((degrees % 360) + 360) % 360) / 45) % 8
  return COMPASS[index]
}

// Formatea un número con coma decimal (formato español)
export function formatNumber(value: number, decimals = 1): string {
  return value.toLocaleString('es-ES', { maximumFractionDigits: decimals })
}

// Velocidad del viento en la unidad elegida en los Ajustes.
// La API siempre la da en km/h; los nudos se calculan aquí (1 nudo = 1,852 km/h).
export function formatWindSpeed(kmh: number, unit: WindUnit = 'kmh'): string {
  if (unit === 'kn') return `${formatNumber(kmh / 1.852, 0)} nudos`
  return `${formatNumber(kmh, 0)} km/h`
}

// Hora de un texto ISO como "2026-12-23T16:00" → "16:00"
export function formatHour(isoLocalTime: string): string {
  return isoLocalTime.slice(11, 16)
}

// Hora de un día que puede ser hoy o mañana, respecto a la hora actual de la zona:
// "15:40" si es el mismo día; "mañana 03:25" si es el siguiente
export function formatRelativeHour(isoLocalTime: string, now: string): string {
  return isoLocalTime.slice(0, 10) === now.slice(0, 10) ? formatHour(isoLocalTime) : `mañana ${formatHour(isoLocalTime)}`
}
