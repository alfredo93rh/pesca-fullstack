import { describe, expect, it } from 'vitest'
import { calculateDaylight } from './sun.service.js'

// Los valores de referencia se han sacado con la librería de astronomía "astral" de Python.
// Se aceptan 3 minutos de diferencia: es la precisión del cálculo.
const minutes = (localTime: string) => {
  const [h, m] = localTime.slice(11, 16).split(':').map(Number)
  return h * 60 + m
}
const expectNear = (localTime: string, expected: string) =>
  expect(Math.abs(minutes(localTime) - minutes(`xxxxxxxxxxx${expected}`))).toBeLessThanOrEqual(3)

describe('calculateDaylight', () => {
  it.each([
    ['Donostia en verano', '2026-07-15', 43.318, -1.987, 7200, '06:41', '21:45'],
    ['Donostia en invierno', '2026-12-31', 43.318, -1.987, 3600, '08:40', '17:41'],
    ['Cabo de Gata en invierno', '2026-12-31', 36.722, -2.193, 3600, '08:21', '18:02'],
    ['Sídney (hemisferio sur)', '2026-03-01', -33.86, 151.21, 39600, '06:42', '19:31'],
  ])('%s: amanecer y atardecer correctos', (_place, date, lat, lon, offset, sunrise, sunset) => {
    const daylight = calculateDaylight(date, lat, lon, offset)!
    expect(daylight.date).toBe(date)
    expect(daylight.sunrise.slice(0, 10)).toBe(date)
    expectNear(daylight.sunrise, sunrise)
    expectNear(daylight.sunset, sunset)
  })

  it('por encima del círculo polar puede no haber amanecer ni atardecer', () => {
    expect(calculateDaylight('2026-06-21', 69.65, 18.96, 7200)).toBeUndefined() // Sol de medianoche
    expect(calculateDaylight('2026-12-21', 69.65, 18.96, 3600)).toBeUndefined() // Noche polar
  })
})
