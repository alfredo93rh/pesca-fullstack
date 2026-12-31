import type { ConditionsSnapshot, SpotConditions } from '../types'

// Condiciones de ejemplo para los tests del frontend, con la forma que devuelve
// GET /api/v1/spots/:id/conditions. Empiezan a las 12:00 del 15/07/2026.
export function makeHour(h: number, overrides: Partial<ConditionsSnapshot> = {}): ConditionsSnapshot {
  const time = new Date(Date.UTC(2026, 6, 15, 12 + h)).toISOString().slice(0, 16)
  return {
    time,
    airTemperature: 21,
    pressure: 1015,
    windSpeed: 12,
    windGusts: 18,
    windDirection: 270,
    precipitation: 0,
    marine: { waveHeight: 0.6, wavePeriod: 7, waveDirection: 300, seaTemperature: 22 },
    ...overrides,
  }
}

export function makeConditions(overrides: Partial<SpotConditions> = {}): SpotConditions {
  const hourly = Array.from({ length: 24 }, (_, h) => makeHour(h))
  return {
    spotId: 'spot-1',
    generatedAt: '2026-07-15T10:05:00.000Z',
    timezone: 'Europe/Madrid',
    current: { ...hourly[0], pressureTrend: 'estable', pressureChange3h: 0.2 },
    hourly,
    fishingIndex: {
      level: 'buena',
      reasons: ['Viento constante de 12 km/h, flojo (buena)', 'Olas de 0,6 m (buena)'],
      warnings: [],
    },
    tide: {
      state: 'subiendo',
      height: 0.4,
      range: 2.9,
      significant: true,
      events: [
        { type: 'pleamar', time: '2026-07-15T15:40', height: 1.4, change: 2.8 },
        { type: 'bajamar', time: '2026-07-15T21:55', height: -1.4, change: 2.8 },
      ],
    },
    bestHours: {
      maxScore: 5,
      windows: [
        {
          start: '2026-07-15T13:00',
          end: '2026-07-15T16:00',
          rating: 'buena',
          score: 3,
          reasons: ['Mar y viento tranquilos', 'Marea subiendo'],
        },
        {
          start: '2026-07-15T20:00',
          end: '2026-07-15T23:00',
          rating: 'muy buena',
          score: 4,
          reasons: ['Mar y viento tranquilos', 'Atardecer'],
        },
      ],
    },
    daylight: [
      { date: '2026-07-15', sunrise: '2026-07-15T06:40', sunset: '2026-07-15T21:46' },
      { date: '2026-07-16', sunrise: '2026-07-16T06:41', sunset: '2026-07-16T21:45' },
    ],
    source: 'open-meteo',
    ...overrides,
  }
}
