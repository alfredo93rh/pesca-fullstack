import type { Daylight } from '../types/conditions.js'

// Amanecer y atardecer de un día en un lugar, calculados con la "ecuación del amanecer"
// (la misma que usa la NOAA, el servicio meteorológico de EE. UU.). Es un cálculo
// astronómico: no hace falta pedírselo a ninguna API y siempre da el mismo resultado.
// Precisión: un par de minutos, de sobra para saber cuándo cambia la luz.

const J2000 = 2451545 // Día juliano del 1 de enero de 2000 a mediodía
const MS_PER_DAY = 86_400_000
const UNIX_EPOCH_JULIAN = 2440587.5 // Día juliano del 1 de enero de 1970

const rad = (degrees: number) => (degrees * Math.PI) / 180
const deg = (radians: number) => (radians * 180) / Math.PI

// Día juliano: número de días desde el año 4713 a. C. Los astrónomos lo usan
// para hacer cuentas con fechas sin preocuparse de meses ni años bisiestos
const toJulian = (date: Date) => date.getTime() / MS_PER_DAY + UNIX_EPOCH_JULIAN
const fromJulian = (julian: number) => new Date((julian - UNIX_EPOCH_JULIAN) * MS_PER_DAY)

// Hora local "2026-07-15T06:42" a partir de un instante UTC y la diferencia horaria del lugar
function toLocal(date: Date, utcOffsetSeconds: number): string {
  return new Date(date.getTime() + utcOffsetSeconds * 1000).toISOString().slice(0, 16)
}

// date: día local en formato "2026-07-15". Devuelve undefined si ese día el sol no sale
// o no se pone (sol de medianoche o noche polar, por encima del círculo polar)
export function calculateDaylight(
  date: string,
  latitude: number,
  longitude: number,
  utcOffsetSeconds: number,
): Daylight | undefined {
  // Días desde el año 2000 hasta el mediodía solar aproximado del lugar
  const n = Math.round(toJulian(new Date(`${date}T12:00:00Z`)) - J2000 + 0.0008)
  const meanNoon = n - longitude / 360

  // Posición del sol: anomalía media, ecuación del centro y longitud eclíptica
  const meanAnomaly = (357.5291 + 0.98560028 * meanNoon) % 360
  const M = rad(meanAnomaly)
  const center = 1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M)
  const eclipticLongitude = rad((meanAnomaly + center + 180 + 102.9372) % 360)

  // Mediodía solar (el sol en lo más alto) y declinación del sol
  const solarNoon = J2000 + meanNoon + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * eclipticLongitude)
  const declination = Math.asin(Math.sin(eclipticLongitude) * Math.sin(rad(23.4397)))

  // Ángulo horario del amanecer. -0,833° es la altura del sol cuando su borde
  // superior toca el horizonte (incluye la refracción de la atmósfera)
  const phi = rad(latitude)
  const cosHourAngle =
    (Math.sin(rad(-0.833)) - Math.sin(phi) * Math.sin(declination)) / (Math.cos(phi) * Math.cos(declination))
  if (cosHourAngle < -1 || cosHourAngle > 1) return undefined

  const hourAngle = deg(Math.acos(cosHourAngle))
  return {
    date,
    sunrise: toLocal(fromJulian(solarNoon - hourAngle / 360), utcOffsetSeconds),
    sunset: toLocal(fromJulian(solarNoon + hourAngle / 360), utcOffsetSeconds),
  }
}
