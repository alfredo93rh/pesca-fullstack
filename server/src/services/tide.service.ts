import type { TideEvent, TideInfo, TideState } from '../types/conditions.js'

// Servicio de mareas: a partir del nivel del mar hora a hora calcula si la marea
// sube o baja y cuándo serán las próximas pleamares y bajamares.
// No llama a ninguna API: recibe los datos que ya ha pedido weather.service.

const TREND_MIN_CHANGE = 0.02 // m por hora: por debajo, se considera que el nivel no cambia
const EXTREME_WINDOW_HOURS = 1 // Si la pleamar o la bajamar está a menos de 1 h, se dice que estamos en ella
const SIGNIFICANT_RANGE = 0.3 // m: con menos diferencia en 24 h la marea apenas se nota

const round2 = (value: number) => Math.round(value * 100) / 100

// Suma minutos a una hora local en el formato de Open-Meteo ("2026-12-30T14:00").
// Se trata como si fuera UTC solo para hacer la cuenta; no se cambia de zona horaria.
function addMinutes(localTime: string, minutes: number): string {
  const date = new Date(`${localTime}:00Z`)
  date.setUTCMinutes(date.getUTCMinutes() + minutes)
  return date.toISOString().slice(0, 16)
}

// Los datos son de hora en hora, pero la pleamar real casi nunca cae en punto.
// Con los tres valores alrededor del pico se ajusta una parábola y se calcula
// en qué momento entre esas horas está el máximo (o el mínimo). Se redondea a 5 minutos.
function refineExtreme(time: string, before: number, peak: number, after: number) {
  const curvature = before - 2 * peak + after
  const offsetHours = curvature === 0 ? 0 : (before - after) / (2 * curvature) // entre -0,5 y 0,5
  const height = peak - ((before - after) * offsetHours) / 4
  const minutes = Math.round((offsetHours * 60) / 5) * 5
  return { time: addMinutes(time, minutes), height: round2(height) }
}

export function calculateTide(
  times: string[],
  levels: (number | null)[],
  currentIndex: number,
): TideInfo | undefined {
  // Si faltan datos (zona sin modelo de nivel del mar), no se devuelve marea
  if (levels.length === 0 || levels.some((value) => value === null)) return undefined
  const values = levels as number[]
  if (currentIndex < 1 || currentIndex >= values.length - 1) return undefined

  // Pleamares (máximos) y bajamares (mínimos) de toda la serie, también las pasadas:
  // se necesita la anterior para saber cuánto sube o baja el agua hasta la siguiente
  const allEvents: Omit<TideEvent, 'change'>[] = []
  for (let i = 1; i < values.length - 1; i++) {
    const [before, value, after] = [values[i - 1], values[i], values[i + 1]]
    const isHigh = value >= before && value > after
    const isLow = value <= before && value < after
    if (isHigh || isLow) {
      allEvents.push({ type: isHigh ? 'pleamar' : 'bajamar', ...refineExtreme(times[i], before, value, after) })
    }
  }

  // Cuánto sube o baja el agua desde la marea anterior. Es lo que se entiende sin
  // saber desde dónde se mide la altura (las tablas oficiales usan otro cero).
  // Si no hay una anterior en los datos, se usa el nivel de la primera hora.
  const events: TideEvent[] = allEvents.map((event, i) => {
    const previousHeight = i > 0 ? allEvents[i - 1].height : values[0]
    return { ...event, change: round2(Math.abs(event.height - previousHeight)) }
  })

  // Estado actual: si hay una pleamar o bajamar muy cerca, estamos en ella;
  // si no, depende de si el nivel sube o baja respecto a la hora anterior y la siguiente
  const now = times[currentIndex]
  const nearby = events.find((event) => {
    const diffHours = (new Date(`${event.time}:00Z`).getTime() - new Date(`${now}:00Z`).getTime()) / 3_600_000
    return Math.abs(diffHours) < EXTREME_WINDOW_HOURS
  })
  const change = values[currentIndex + 1] - values[currentIndex - 1]
  let state: TideState
  if (nearby) state = nearby.type
  else if (change > TREND_MIN_CHANGE) state = 'subiendo'
  else if (change < -TREND_MIN_CHANGE) state = 'bajando'
  else state = values[currentIndex] >= 0 ? 'pleamar' : 'bajamar'

  // Diferencia entre el nivel más alto y el más bajo de las próximas 24 horas
  const next24 = values.slice(currentIndex, currentIndex + 24)
  const range = round2(Math.max(...next24) - Math.min(...next24))

  return {
    state,
    height: round2(values[currentIndex]),
    // Solo las que aún no han pasado (o la que estamos viviendo ahora)
    events: events.filter((event) => event === nearby || event.time > now).slice(0, 4),
    range,
    significant: range >= SIGNIFICANT_RANGE,
  }
}
