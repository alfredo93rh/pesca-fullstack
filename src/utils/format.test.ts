import { describe, expect, it } from 'vitest'
import { degreesToCompass, formatHour, formatNumber, formatRelativeHour, formatWindSpeed } from './format'

describe('degreesToCompass', () => {
  it.each([
    [0, 'N'],
    [44, 'NE'],
    [90, 'E'],
    [180, 'S'],
    [225, 'SO'],
    [270, 'O'],
    [337, 'NO'],
    [359, 'N'],
    [360, 'N'],
    [-90, 'O'],
  ])('%i grados es %s', (degrees, point) => {
    expect(degreesToCompass(degrees)).toBe(point)
  })
})

describe('formatNumber y formatHour', () => {
  it('usan el formato español', () => {
    expect(formatNumber(12.345)).toBe('12,3')
    expect(formatNumber(1019.6, 0)).toBe('1020')
    expect(formatHour('2026-12-31T08:00')).toBe('08:00')
  })
})

describe('formatWindSpeed', () => {
  it('muestra km/h o nudos según la preferencia (1 nudo = 1,852 km/h)', () => {
    expect(formatWindSpeed(18.52)).toBe('19 km/h')
    expect(formatWindSpeed(18.52, 'kn')).toBe('10 nudos')
  })
})

describe('formatRelativeHour', () => {
  it('añade "mañana" si la hora es de otro día', () => {
    expect(formatRelativeHour('2026-07-15T21:46', '2026-07-15T12:00')).toBe('21:46')
    expect(formatRelativeHour('2026-07-16T06:41', '2026-07-15T12:00')).toBe('mañana 06:41')
  })
})
