import { vi } from 'vitest'

// Datos de prueba con la misma forma que las respuestas de Open-Meteo.
// Los tests del backend no llaman a la API real: así no dependen de internet,
// siempre dan el mismo resultado y se pueden probar casos difíciles de ver
// en la realidad (temporal, zona sin datos del mar, Open-Meteo caído…).

// Momento "actual" de los tests: 15/07/2026 a las 10:20 UTC (12:20 en Madrid en verano).
// Se fija con vi.setSystemTime para que la hora actual siempre sea la misma.
export const NOW = new Date('2026-07-15T10:20:00Z')
export const OFFSET_SECONDS = 7200 // Madrid en verano: UTC+2
export const TIMEZONE = 'Europe/Madrid'

// Horas locales en el formato de Open-Meteo ("2026-07-15T12:00"),
// desde "past" horas antes de la actual hasta "forecast" horas después
export function localHours(past: number, forecast: number): string[] {
  const start = new Date(NOW.getTime() + OFFSET_SECONDS * 1000)
  start.setUTCMinutes(0, 0, 0)
  const hours: string[] = []
  for (let h = -past; h < forecast; h++) {
    hours.push(new Date(start.getTime() + h * 3_600_000).toISOString().slice(0, 16))
  }
  return hours
}

// Cada valor se calcula con una función de "h": las horas respecto a la actual
// (h = 0 es la hora actual, h = -1 la anterior, h = 5 dentro de cinco horas…)
type HourlyValue = (h: number) => number | null

export interface ForecastOptions {
  temperature?: HourlyValue
  pressure?: HourlyValue
  wind?: HourlyValue
  gusts?: HourlyValue
  windDirection?: HourlyValue
  precipitation?: HourlyValue
}

export interface MarineOptions {
  waveHeight?: HourlyValue
  wavePeriod?: HourlyValue
  waveDirection?: HourlyValue
  seaTemperature?: HourlyValue
  seaLevel?: HourlyValue
}

const PAST = 3
const FORECAST = 24
const MARINE_PAST = 8
const MARINE_FORECAST = 40

function series(past: number, forecast: number, value: HourlyValue) {
  return localHours(past, forecast).map((_, i) => value(i - past))
}

// Respuesta de la API meteorológica (https://api.open-meteo.com/v1/forecast)
export function forecastResponse(options: ForecastOptions = {}) {
  const {
    temperature = () => 20,
    pressure = () => 1015,
    wind = () => 10,
    gusts = () => 15,
    windDirection = () => 270,
    precipitation = () => 0,
  } = options
  return {
    timezone: TIMEZONE,
    utc_offset_seconds: OFFSET_SECONDS,
    hourly: {
      time: localHours(PAST, FORECAST),
      temperature_2m: series(PAST, FORECAST, temperature),
      pressure_msl: series(PAST, FORECAST, pressure),
      wind_speed_10m: series(PAST, FORECAST, wind),
      wind_gusts_10m: series(PAST, FORECAST, gusts),
      wind_direction_10m: series(PAST, FORECAST, windDirection),
      precipitation: series(PAST, FORECAST, precipitation),
    },
  }
}

// Marea de prueba: una onda de 12,42 horas (lo que dura un ciclo de marea real)
export const semidiurnalTide =
  (amplitude: number, phaseHours = 0): HourlyValue =>
  (h) =>
    Math.round(amplitude * Math.cos((2 * Math.PI * (h - phaseHours)) / 12.42) * 1000) / 1000

// Respuesta de la API marina (https://marine-api.open-meteo.com/v1/marine)
export function marineResponse(options: MarineOptions = {}) {
  const {
    waveHeight = () => 0.6,
    wavePeriod = () => 7,
    waveDirection = () => 300,
    seaTemperature = () => 22,
    seaLevel = semidiurnalTide(1.5),
  } = options
  return {
    timezone: TIMEZONE,
    utc_offset_seconds: OFFSET_SECONDS,
    hourly: {
      time: localHours(MARINE_PAST, MARINE_FORECAST),
      wave_height: series(MARINE_PAST, MARINE_FORECAST, waveHeight),
      wave_period: series(MARINE_PAST, MARINE_FORECAST, wavePeriod),
      wave_direction: series(MARINE_PAST, MARINE_FORECAST, waveDirection),
      sea_surface_temperature: series(MARINE_PAST, MARINE_FORECAST, seaTemperature),
      sea_level_height_msl: series(MARINE_PAST, MARINE_FORECAST, seaLevel),
    },
  }
}

// Una zona en tierra: Open-Meteo responde, pero sin ningún dato del mar
export function inlandMarineResponse() {
  return marineResponse({
    waveHeight: () => null,
    wavePeriod: () => null,
    waveDirection: () => null,
    seaTemperature: () => null,
    seaLevel: () => null,
  })
}

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

// Sustituye fetch por uno falso que contesta como Open-Meteo.
// Devuelve el mock para poder comprobar con qué direcciones se ha llamado.
export function mockOpenMeteo(
  forecast: unknown = forecastResponse(),
  marine: unknown = marineResponse(),
) {
  const fetchMock = vi.fn(async (input: string | URL | Request) => {
    const url = String(input)
    return jsonResponse(url.includes('marine') ? marine : forecast)
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

// Open-Meteo contesta con un error (por ejemplo, 503 si está caído)
export function mockOpenMeteoError(status: number) {
  const fetchMock = vi.fn(async () => new Response('Service Unavailable', { status }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

// No hay conexión con Open-Meteo (fetch falla antes de recibir respuesta)
export function mockOpenMeteoNetworkError() {
  const fetchMock = vi.fn(async () => {
    throw new TypeError('fetch failed')
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}
