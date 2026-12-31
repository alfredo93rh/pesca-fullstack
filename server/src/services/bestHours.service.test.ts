import { describe, expect, it } from 'vitest'
import type { ConditionsSnapshot, Daylight, TideInfo } from '../types/conditions.js'
import { calculateBestHours, scoreHours } from './bestHours.service.js'

// 24 horas desde las 00:00 del 15/07/2026, todas tranquilas salvo lo que cambie cada test
function hours(overrides: (h: number) => Partial<ConditionsSnapshot> = () => ({})): ConditionsSnapshot[] {
  return Array.from({ length: 24 }, (_, h) => ({
    time: `2026-07-15T${String(h).padStart(2, '0')}:00`,
    airTemperature: 20,
    pressure: 1015,
    windSpeed: 10,
    windGusts: 15,
    windDirection: 270,
    precipitation: 0,
    marine: { waveHeight: 0.5, wavePeriod: 7, waveDirection: 300, seaTemperature: 22 },
    ...overrides(h),
  }))
}

const past: ConditionsSnapshot[] = hours().slice(0, 3).map((hour, i) => ({ ...hour, time: `2026-07-14T${21 + i}:00` }))

// Sin amanecer ni atardecer dentro de las 24 horas, para probar cada factor por separado
const noLight: Daylight[] = []
const daylight: Daylight[] = [{ date: '2026-07-15', sunrise: '2026-07-15T06:40', sunset: '2026-07-15T21:46' }]

// Marea: bajamar a las 05:00, pleamar a las 11:15 y bajamar a las 17:30
const tide: TideInfo = {
  state: 'subiendo',
  height: 0,
  range: 3,
  significant: true,
  events: [
    { type: 'bajamar', time: '2026-07-15T05:00', height: -1.5, change: 3 },
    { type: 'pleamar', time: '2026-07-15T11:15', height: 1.5, change: 3 },
    { type: 'bajamar', time: '2026-07-15T17:30', height: -1.5, change: 3 },
  ],
}

const scoreAt = (scores: ReturnType<typeof scoreHours>, hour: number) => scores[hour]

describe('scoreHours', () => {
  it('una hora tranquila sin nada más vale 2', () => {
    const scores = scoreHours({ hours: hours(), pastHours: past, daylight: noLight })
    expect(scoreAt(scores, 12)).toEqual({ time: '2026-07-15T12:00', score: 2, reasons: ['Mar y viento tranquilos'] })
  })

  it('con mar o viento regulares vale 1, y con mar o viento malos queda descartada (0)', () => {
    const scores = scoreHours({
      hours: hours((h) => (h === 10 ? { windSpeed: 25, windGusts: 25 } : h === 11 ? { windSpeed: 40, windGusts: 45 } : {})),
      pastHours: past,
      tide,
      daylight,
    })
    expect(scoreAt(scores, 10).score).toBe(2) // Regular (1) + marea subiendo (1)
    expect(scoreAt(scores, 10).reasons[0]).toBe('Mar y viento aceptables')
    expect(scoreAt(scores, 11)).toMatchObject({ score: 0, reasons: [] }) // Aunque la marea suba
  })

  it('suma 1 mientras la marea sube (entre la bajamar y la pleamar)', () => {
    const scores = scoreHours({ hours: hours(), pastHours: past, tide, daylight: noLight })
    expect(scoreAt(scores, 8).reasons).toContain('Marea subiendo') // De 05:00 a 11:15 sube
    expect(scoreAt(scores, 8).score).toBe(3)
    expect(scoreAt(scores, 14).reasons).not.toContain('Marea subiendo') // De 11:15 a 17:30 baja
  })

  it('no cuenta la marea donde apenas se nota', () => {
    const scores = scoreHours({ hours: hours(), pastHours: past, tide: { ...tide, significant: false }, daylight: noLight })
    expect(scoreAt(scores, 8).score).toBe(2)
  })

  it('suma 1 una hora antes y una después del amanecer y del atardecer', () => {
    const scores = scoreHours({ hours: hours(), pastHours: past, daylight })
    // Amanecer a las 06:40: cuentan las horas de las 05:00 (05:40-06:00), 06:00 y 07:00
    expect([5, 6, 7].map((h) => scoreAt(scores, h).reasons)).toEqual([
      ['Mar y viento tranquilos', 'Amanecer'],
      ['Mar y viento tranquilos', 'Amanecer'],
      ['Mar y viento tranquilos', 'Amanecer'],
    ])
    expect(scoreAt(scores, 4).score).toBe(2)
    expect(scoreAt(scores, 8).score).toBe(2)
    expect(scoreAt(scores, 21).reasons).toContain('Atardecer')
  })

  it('suma 1 si la presión baja suavemente y resta 1 si cambia demasiado rápido', () => {
    const gentle = scoreHours({ hours: hours((h) => ({ pressure: 1015 - 0.5 * h })), pastHours: past, daylight: noLight })
    expect(scoreAt(gentle, 12).reasons).toContain('Presión bajando suavemente') // -1,5 hPa en 3 h
    expect(scoreAt(gentle, 12).score).toBe(3)

    const rising = scoreHours({ hours: hours((h) => ({ pressure: 1000 + h })), pastHours: past, daylight: noLight })
    expect(scoreAt(rising, 12).score).toBe(1) // +3 hPa en 3 h

    const falling = scoreHours({ hours: hours((h) => ({ pressure: 1030 - 1.5 * h })), pastHours: past, daylight: noLight })
    expect(scoreAt(falling, 12).score).toBe(1) // -4,5 hPa en 3 h: posible cambio de tiempo
  })

  it('usa las horas anteriores para la presión de las primeras horas', () => {
    const pastFalling = past.map((hour, i) => ({ ...hour, pressure: 1017 - 0.5 * i }))
    const scores = scoreHours({ hours: hours(() => ({ pressure: 1015 })), pastHours: pastFalling, daylight: noLight })
    expect(scoreAt(scores, 0).reasons).toContain('Presión bajando suavemente') // 1017 → 1015
  })

  it('resta 1 con lluvia fuerte y nunca baja de 0 ni pasa de 5', () => {
    const rain = scoreHours({ hours: hours(() => ({ precipitation: 3 })), pastHours: past, daylight: noLight })
    expect(scoreAt(rain, 12).score).toBe(1)

    const everything = scoreHours({
      hours: hours((h) => ({ pressure: 1015 - 0.5 * h })),
      pastHours: past,
      tide,
      daylight,
    })
    expect(everything.every((hour) => hour.score >= 0 && hour.score <= 5)).toBe(true)
    // 06:00: tranquilo (2) + marea subiendo + amanecer + presión bajando = 5
    expect(scoreAt(everything, 6).score).toBe(5)
  })
})

describe('calculateBestHours', () => {
  it('junta las horas seguidas buenas en franjas, con su valoración y motivos', () => {
    // Marea subiendo de 05:00 a 11:15 (3 puntos) y, además, amanecer de 05:00 a 07:59 (4 puntos)
    const { windows, maxScore } = calculateBestHours({ hours: hours(), pastHours: past, tide, daylight: noLight })
    expect(maxScore).toBe(5)
    expect(windows).toEqual([
      {
        start: '2026-07-15T05:00',
        end: '2026-07-15T12:00',
        rating: 'buena',
        score: 3,
        reasons: ['Mar y viento tranquilos', 'Marea subiendo'],
      },
    ])

    // Con el amanecer, la franja de 05:00 a 08:00 pasa a "muy buena"
    const withLight = calculateBestHours({ hours: hours(), pastHours: past, tide, daylight })
    expect(withLight.windows[0]).toEqual({
      start: '2026-07-15T05:00',
      end: '2026-07-15T08:00',
      rating: 'muy buena',
      score: 4,
      reasons: ['Mar y viento tranquilos', 'Marea subiendo', 'Amanecer'],
    })
  })

  it('si casi todo el día es bueno, solo marca las horas que destacan', () => {
    // Todo el día tranquilo con la presión bajando suave (3 puntos), y el amanecer y el
    // atardecer (4 puntos): saldrían 24 horas buenas, así que solo cuentan las de 4
    const { windows } = calculateBestHours({
      hours: hours((h) => ({ pressure: 1015 - 0.5 * h })),
      pastHours: past.map((hour, i) => ({ ...hour, pressure: 1016.5 - 0.5 * i })),
      daylight,
    })
    expect(windows.map((window) => [window.start.slice(11), window.end.slice(11)])).toEqual([
      ['05:00', '08:00'],
      ['20:00', '23:00'],
    ])
  })

  it('devuelve como mucho 3 franjas, las mejores, por orden de hora', () => {
    // Un poco de viento cada dos horas parte el día en muchas franjas cortas
    const { windows } = calculateBestHours({
      hours: hours((h) => (h % 3 === 0 ? { windSpeed: 40, windGusts: 40 } : {})),
      pastHours: past,
      tide,
      daylight,
    })
    expect(windows.length).toBeLessThanOrEqual(3)
    const starts = windows.map((window) => window.start)
    expect([...starts].sort()).toEqual(starts)
  })

  it('si no hay horas de 3 puntos, enseña las tranquilas como "aceptable"', () => {
    const { windows } = calculateBestHours({ hours: hours(), pastHours: past, daylight: noLight })
    expect(windows).toEqual([
      {
        start: '2026-07-15T00:00',
        end: '2026-07-16T00:00',
        rating: 'aceptable',
        score: 2,
        reasons: ['Mar y viento tranquilos'],
      },
    ])
  })

  it('con temporal todo el día no recomienda ninguna hora', () => {
    const { windows } = calculateBestHours({
      hours: hours(() => ({ marine: { waveHeight: 3.5, wavePeriod: 12, waveDirection: 300, seaTemperature: 18 } })),
      pastHours: past,
      tide,
      daylight,
    })
    expect(windows).toEqual([])
  })
})
