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

// Velocidad del viento. De momento siempre en km/h; con el Context de preferencias
// se podrá elegir nudos (1 nudo = 1,852 km/h)
export function formatWindSpeed(kmh: number): string {
  return `${formatNumber(kmh, 0)} km/h`
}

// Hora de un texto ISO como "2026-12-23T16:00" → "16:00"
export function formatHour(isoLocalTime: string): string {
  return isoLocalTime.slice(11, 16)
}
