import { describe, expect, it } from 'vitest'
import { distanceKm, formatDistance } from './geo'

const donostia = { latitude: 43.318, longitude: -1.987 }
const bilbao = { latitude: 43.263, longitude: -2.935 }
const madrid = { latitude: 40.4168, longitude: -3.7038 }

describe('distanceKm', () => {
  it('calcula distancias en línea recta conocidas', () => {
    expect(distanceKm(donostia, bilbao)).toBeCloseTo(77, 0) // Unos 77 km
    expect(distanceKm(donostia, madrid)).toBeGreaterThan(350)
    expect(distanceKm(donostia, madrid)).toBeLessThan(355) // Unos 352 km
  })

  it('da 0 para el mismo punto y lo mismo en los dos sentidos', () => {
    expect(distanceKm(donostia, donostia)).toBe(0)
    expect(distanceKm(bilbao, madrid)).toBeCloseTo(distanceKm(madrid, bilbao), 10)
  })
})

describe('formatDistance', () => {
  it('usa metros por debajo de 1 km y km con o sin decimales', () => {
    expect(formatDistance(0.853)).toBe('a 850 m')
    expect(formatDistance(3.24)).toBe('a 3,2 km')
    expect(formatDistance(77.4)).toBe('a 77 km')
  })
})
