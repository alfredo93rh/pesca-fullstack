import type {
  BestHours,
  BestHoursRating,
  BestHoursWindow,
  ConditionsSnapshot,
  Daylight,
  TideInfo,
} from '../types/conditions.js'
import { conditionsLevel } from './fishingIndex.service.js'

// Mejores horas para pescar en las próximas 24 horas (ver docs/design.md, apartado 8.2).
// No llama a ninguna API: usa los datos que ya tiene la respuesta de condiciones.
//
// Cada hora recibe una puntuación de 0 a 5:
//   - Mar y viento (el mismo criterio que el índice de pesca): buena = 2, regular = 1.
//     Si son malos, la hora queda descartada: no se recomienda por mucho que suba la marea.
//   - +1 si la marea está subiendo (solo donde la marea se nota).
//   - +1 cerca del amanecer o del atardecer (una hora antes y una después).
//   - +1 si la presión baja suavemente.
//   - -1 si la presión sube rápido o baja muy rápido, o si llueve fuerte.
// Después se juntan en franjas las horas seguidas con buena puntuación: al menos 3 puntos
// y, como mucho, un punto menos que la mejor hora del día. Si así salen más de 8 horas,
// solo se quedan las de la puntuación más alta. Así, en un día muy tranquilo no se marcan
// como "mejores" casi todas las horas, solo las que destacan.

export const MAX_SCORE = 5
const MIN_SCORE = 3 // Puntuación mínima para que una hora sea "buena"
const FALLBACK_SCORE = 2 // Si no hay ninguna, se enseñan las horas tranquilas (mar y viento buenos)
const MAX_WINDOWS = 3
const MAX_BEST_HOURS = 8 // Si hay más horas buenas, se sube el listón
const LIGHT_WINDOW_MS = 60 * 60 * 1000 // Una hora antes y una después del amanecer y del atardecer
const HEAVY_RAIN = 2 // mm en una hora

// Orden en el que se muestran los motivos de una franja
const REASON_ORDER = [
  'Mar y viento tranquilos',
  'Mar y viento aceptables',
  'Marea subiendo',
  'Amanecer',
  'Atardecer',
  'Presión bajando suavemente',
]

// Las horas de Open-Meteo son locales y sin zona horaria ("2026-07-15T19:00").
// Para compararlas entre sí se leen como si fueran UTC: la diferencia entre dos horas es la misma.
const toMs = (localTime: string) => new Date(`${localTime}:00Z`).getTime()
const addHour = (localTime: string) => new Date(toMs(localTime) + 3_600_000).toISOString().slice(0, 16)

export interface HourScore {
  time: string
  score: number // 0 si la hora está descartada
  reasons: string[]
}

export interface BestHoursInput {
  hours: ConditionsSnapshot[] // Próximas 24 horas (la primera es la actual)
  pastHours: ConditionsSnapshot[] // Las 3 horas anteriores, para la tendencia de la presión
  tide?: TideInfo
  daylight: Daylight[]
}

// ¿Sube la marea a esta hora? Sí, si la siguiente marea que llega es una pleamar
function isTideRising(time: string, tide?: TideInfo): boolean {
  if (!tide?.significant) return false
  const next = tide.events.find((event) => event.time > time)
  return next?.type === 'pleamar'
}

// ¿Coincide la hora (de hh:00 a hh:59) con el amanecer o el atardecer, con una hora de margen?
function lightReason(time: string, daylight: Daylight[]): string | null {
  const start = toMs(time)
  const end = start + 3_600_000
  for (const day of daylight) {
    for (const [moment, label] of [
      [day.sunrise, 'Amanecer'],
      [day.sunset, 'Atardecer'],
    ] as const) {
      const at = toMs(moment)
      if (start < at + LIGHT_WINDOW_MS && end > at - LIGHT_WINDOW_MS) return label
    }
  }
  return null
}

// Puntuación de cada hora, con los motivos que la suben
export function scoreHours({ hours, pastHours, tide, daylight }: BestHoursInput): HourScore[] {
  const series = [...pastHours, ...hours]
  const offset = pastHours.length

  return hours.map((hour, i) => {
    const level = conditionsLevel(hour)
    if (level === 'mala') return { time: hour.time, score: 0, reasons: [] }

    const reasons: string[] = [level === 'buena' ? 'Mar y viento tranquilos' : 'Mar y viento aceptables']
    let score = level === 'buena' ? 2 : 1

    if (isTideRising(hour.time, tide)) {
      score += 1
      reasons.push('Marea subiendo')
    }

    const light = lightReason(hour.time, daylight)
    if (light) {
      score += 1
      reasons.push(light)
    }

    // Presión: cambio respecto a 3 horas antes (con los mismos criterios que el índice de pesca)
    const before = series[offset + i - 3]
    if (before) {
      const change = hour.pressure - before.pressure
      if (change <= -1 && change >= -3) {
        score += 1
        reasons.push('Presión bajando suavemente')
      } else if (change >= 2 || change < -3) {
        score -= 1
      }
    }

    if (hour.precipitation >= HEAVY_RAIN) score -= 1

    return { time: hour.time, score: Math.max(0, Math.min(MAX_SCORE, score)), reasons }
  })
}

function ratingFor(score: number): BestHoursRating {
  if (score >= 4) return 'muy buena'
  if (score >= MIN_SCORE) return 'buena'
  return 'aceptable'
}

// Junta las horas seguidas que llegan a la puntuación mínima
function groupWindows(scores: HourScore[], minScore: number): BestHoursWindow[] {
  const windows: BestHoursWindow[] = []
  let current: HourScore[] = []

  const close = () => {
    if (current.length === 0) return
    const score = Math.max(...current.map((hour) => hour.score))
    // Los motivos de todas las horas de la franja, sin repetir y siempre en el mismo orden
    const reasons = REASON_ORDER.filter((reason) => current.some((hour) => hour.reasons.includes(reason)))
    // Si en la franja hay horas tranquilas y aceptables, se dice solo lo mejor
    const filtered = reasons.includes('Mar y viento tranquilos')
      ? reasons.filter((reason) => reason !== 'Mar y viento aceptables')
      : reasons
    windows.push({
      start: current[0].time,
      end: addHour(current[current.length - 1].time),
      rating: ratingFor(score),
      score,
      reasons: filtered,
    })
    current = []
  }

  for (const hour of scores) {
    if (hour.score >= minScore) current.push(hour)
    else close()
  }
  close()
  return windows
}

export function calculateBestHours(input: BestHoursInput): BestHours {
  const scores = scoreHours(input)
  const top = Math.max(0, ...scores.map((hour) => hour.score))

  let threshold = Math.max(MIN_SCORE, top - 1)
  if (scores.filter((hour) => hour.score >= threshold).length > MAX_BEST_HOURS) threshold = Math.max(threshold, top)

  let windows = groupWindows(scores, threshold)
  if (windows.length === 0 && top >= FALLBACK_SCORE) windows = groupWindows(scores, FALLBACK_SCORE)

  // Las mejores franjas (más puntuación; a igualdad, más largas y antes), por orden de hora
  const best = [...windows]
    .sort((a, b) => b.score - a.score || toMs(b.end) - toMs(b.start) - (toMs(a.end) - toMs(a.start)) || toMs(a.start) - toMs(b.start))
    .slice(0, MAX_WINDOWS)
    .sort((a, b) => toMs(a.start) - toMs(b.start))

  return { windows: best, maxScore: MAX_SCORE }
}
