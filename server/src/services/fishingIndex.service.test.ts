import { describe, expect, it } from 'vitest'
import type { CurrentConditions } from '../types/conditions.js'
import { calculateFishingIndex } from './fishingIndex.service.js'

// Condiciones de partida: buenas en todo (poco viento, mar en calma, presión estable).
// Cada test cambia solo lo que quiere probar.
function conditions(overrides: Partial<CurrentConditions> = {}): CurrentConditions {
  return {
    time: '2026-07-15T12:00',
    airTemperature: 20,
    pressure: 1015,
    windSpeed: 10,
    windGusts: 15,
    windDirection: 270,
    precipitation: 0,
    marine: { waveHeight: 0.5, wavePeriod: 7, waveDirection: 300, seaTemperature: 22 },
    pressureTrend: 'estable',
    pressureChange3h: 0,
    ...overrides,
  }
}

const marine = (waveHeight: number) => ({ waveHeight, wavePeriod: 7, waveDirection: 300, seaTemperature: 22 })

describe('calculateFishingIndex', () => {
  it('da "buena" con poco viento, mar en calma y presión estable', () => {
    const index = calculateFishingIndex(conditions())
    expect(index.level).toBe('buena')
    expect(index.warnings).toEqual([])
    // Un motivo por factor: viento, olas, rachas y presión
    expect(index.reasons).toHaveLength(4)
  })

  it.each([
    [19, 'buena'],
    [20, 'regular'],
    [35, 'regular'],
    [36, 'mala'],
  ])('con viento de %i km/h da "%s"', (windSpeed, level) => {
    expect(calculateFishingIndex(conditions({ windSpeed, windGusts: windSpeed })).level).toBe(level)
  })

  it.each([
    [0.9, 'buena'],
    [1.5, 'regular'],
    [2.1, 'mala'],
  ])('con olas de %f m da "%s"', (waveHeight, level) => {
    expect(calculateFishingIndex(conditions({ marine: marine(waveHeight) })).level).toBe(level)
  })

  it('manda el factor más desfavorable de viento y oleaje', () => {
    expect(calculateFishingIndex(conditions({ windSpeed: 5, marine: marine(2.5) })).level).toBe('mala')
  })

  it('las rachas fuertes bajan un nivel como mucho y siempre avisan', () => {
    const index = calculateFishingIndex(conditions({ windSpeed: 10, windGusts: 60 }))
    expect(index.level).toBe('regular') // De buena a regular, no a mala
    expect(index.warnings).toHaveLength(1)
    expect(index.warnings[0]).toContain('rachas puntuales de hasta 60 km/h')
  })

  it('escribe los números con coma decimal', () => {
    const index = calculateFishingIndex(conditions({ windSpeed: 12.4, windGusts: 13 }))
    expect(index.reasons[0]).toContain('12,4 km/h')
  })

  it('la presión bajando suavemente mejora la valoración un nivel', () => {
    const index = calculateFishingIndex(
      conditions({ windSpeed: 25, windGusts: 25, pressureTrend: 'baja', pressureChange3h: -2 }),
    )
    expect(index.level).toBe('buena') // Era regular por el viento
    expect(index.reasons.at(-1)).toContain('favorable')
  })

  it('la presión bajando no mejora una valoración "mala"', () => {
    const index = calculateFishingIndex(
      conditions({ windSpeed: 40, windGusts: 40, pressureTrend: 'baja', pressureChange3h: -2 }),
    )
    expect(index.level).toBe('mala')
  })

  it('la presión subiendo rápido empeora un nivel', () => {
    const index = calculateFishingIndex(conditions({ pressureTrend: 'sube', pressureChange3h: 2.5 }))
    expect(index.level).toBe('regular')
    expect(index.reasons.at(-1)).toContain('desfavorable')
  })

  it('avisa si la presión baja muy rápido (posible cambio de tiempo)', () => {
    const index = calculateFishingIndex(conditions({ pressureTrend: 'baja', pressureChange3h: -4 }))
    expect(index.warnings).toContain('La presión está bajando muy rápido: puede acercarse un cambio de tiempo.')
  })

  it('sin datos del mar solo valora el viento y la presión', () => {
    const index = calculateFishingIndex(conditions({ marine: undefined }))
    expect(index.level).toBe('buena')
    expect(index.reasons.some((reason) => reason.startsWith('Olas'))).toBe(false)
  })
})
