import { env } from '../config/env.js'
import type {
  ConditionsSnapshot,
  CurrentConditions,
  MarineConditions,
  PressureTrend,
  TideInfo,
} from '../types/conditions.js'
import { calculateTide } from './tide.service.js'
import { HttpError, upstreamError } from '../utils/HttpError.js'

// Servicio del tiempo: es el ÚNICO sitio de la aplicación que habla con Open-Meteo.
// Pide los datos a la API meteorológica y a la marina, los combina y los convierte
// a nuestros propios tipos. Si algún día se añade otro proveedor (por ejemplo, AEMET)
// o una caché, solo hay que tocar este archivo.

const PAST_HOURS = 3 // Para calcular la tendencia de la presión
const FORECAST_HOURS = 24 // Previsión por horas que se devuelve
const TIDE_FORECAST_HOURS = 40 // Para la marea se piden más horas, así siempre se encuentran la próxima pleamar y bajamar
const TIDE_PAST_HOURS = 8 // …y más horas pasadas, para tener la marea anterior y saber cuánto sube o baja el agua

const WEATHER_VARIABLES = [
  'temperature_2m',
  'pressure_msl',
  'wind_speed_10m',
  'wind_gusts_10m',
  'wind_direction_10m',
  'precipitation',
] as const

const MARINE_VARIABLES = [
  'wave_height',
  'wave_period',
  'wave_direction',
  'sea_surface_temperature',
  'sea_level_height_msl', // Nivel del mar: incluye la marea
] as const

type WeatherVariable = (typeof WEATHER_VARIABLES)[number]
type MarineVariable = (typeof MARINE_VARIABLES)[number]

// Forma (parcial) de la respuesta de Open-Meteo que nos interesa
interface OpenMeteoResponse<V extends string> {
  timezone: string
  utc_offset_seconds: number
  hourly: { time: string[] } & Record<V, (number | null)[]>
}

export interface WeatherData {
  timezone: string
  utcOffsetSeconds: number
  current: CurrentConditions
  hourly: ConditionsSnapshot[]
  pastHours: ConditionsSnapshot[] // Las 3 horas anteriores (solo para cálculos, no van en la respuesta)
  tide?: TideInfo
}

// Hace una petición a Open-Meteo y devuelve el JSON, o lanza un error 502
async function fetchOpenMeteo<V extends string>(
  baseUrl: string,
  latitude: number,
  longitude: number,
  variables: readonly V[],
  extraParams: Record<string, string> = {},
): Promise<OpenMeteoResponse<V>> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    hourly: variables.join(','),
    past_hours: String(PAST_HOURS),
    forecast_hours: String(FORECAST_HOURS),
    timezone: 'auto',
    ...extraParams,
  })

  let response: Response
  try {
    response = await fetch(`${baseUrl}?${params}`, {
      signal: AbortSignal.timeout(env.openMeteo.timeoutMs),
    })
  } catch (error) {
    console.error('Error de conexión con Open-Meteo:', error)
    throw upstreamError('No se ha podido conectar con el servicio meteorológico')
  }

  if (!response.ok) {
    console.error(`Open-Meteo respondió ${response.status}: ${await response.text()}`)
    throw upstreamError('El servicio meteorológico ha devuelto un error')
  }

  return (await response.json()) as OpenMeteoResponse<V>
}

// Hora local actual de la zona en el formato de Open-Meteo ("2026-12-23T14:00")
function currentLocalHour(utcOffsetSeconds: number): string {
  const local = new Date(Date.now() + utcOffsetSeconds * 1000)
  return `${local.toISOString().slice(0, 13)}:00`
}

function pressureTrendFrom(change: number): PressureTrend {
  if (change >= 1) return 'sube'
  if (change <= -1) return 'baja'
  return 'estable'
}

const round = (value: number, decimals = 1) => Math.round(value * 10 ** decimals) / 10 ** decimals

// Obtiene las condiciones actuales y la previsión por horas de una ubicación de mar
export async function getMarineWeather(latitude: number, longitude: number): Promise<WeatherData> {
  // Las dos peticiones se hacen a la vez (en paralelo) para tardar menos
  const [weather, marine] = await Promise.all([
    fetchOpenMeteo<WeatherVariable>(env.openMeteo.forecastUrl, latitude, longitude, WEATHER_VARIABLES),
    fetchOpenMeteo<MarineVariable>(env.openMeteo.marineUrl, latitude, longitude, MARINE_VARIABLES, {
      cell_selection: 'sea',
      past_hours: String(TIDE_PAST_HOURS),
      forecast_hours: String(TIDE_FORECAST_HOURS),
    }),
  ])

  // Si no hay ningún dato de oleaje, la ubicación no está en el mar
  const hasMarineData = marine.hourly.wave_height?.some((value) => value !== null)
  if (!hasMarineData) {
    throw new HttpError(
      400,
      'NO_MARINE_DATA',
      'No hay datos marinos para esta ubicación. Comprueba que la zona está en la costa.',
    )
  }

  // Índice de cada hora en la respuesta marina, para combinar las dos por la hora
  const marineIndexByTime = new Map(marine.hourly.time.map((time, index) => [time, index]))

  const snapshots: ConditionsSnapshot[] = weather.hourly.time.map((time, i) => {
    const w = weather.hourly
    const snapshot: ConditionsSnapshot = {
      time,
      airTemperature: round(w.temperature_2m[i] ?? 0),
      pressure: round(w.pressure_msl[i] ?? 0),
      windSpeed: round(w.wind_speed_10m[i] ?? 0),
      windGusts: round(w.wind_gusts_10m[i] ?? 0),
      windDirection: Math.round(w.wind_direction_10m[i] ?? 0),
      precipitation: round(w.precipitation[i] ?? 0),
    }

    const j = marineIndexByTime.get(time)
    const m = marine.hourly
    if (j !== undefined && m.wave_height[j] !== null) {
      const marineConditions: MarineConditions = {
        waveHeight: round(m.wave_height[j] ?? 0, 2),
        wavePeriod: round(m.wave_period[j] ?? 0),
        waveDirection: Math.round(m.wave_direction[j] ?? 0),
        seaTemperature: round(m.sea_surface_temperature[j] ?? 0),
      }
      snapshot.marine = marineConditions
    }
    return snapshot
  })

  // Buscamos la hora actual. Si no se encuentra, es la que va justo después de las horas pasadas
  const nowTime = currentLocalHour(weather.utc_offset_seconds)
  let currentIndex = snapshots.findIndex((s) => s.time === nowTime)
  if (currentIndex === -1) currentIndex = Math.min(PAST_HOURS, snapshots.length - 1)

  const currentSnapshot = snapshots[currentIndex]
  const threeHoursAgo = snapshots[Math.max(0, currentIndex - 3)]
  const pressureChange3h = round(currentSnapshot.pressure - threeHoursAgo.pressure)

  // Marea: se calcula con la serie marina completa (más larga que la del tiempo)
  const marineNowIndex = marine.hourly.time.indexOf(currentSnapshot.time)
  const tide = calculateTide(
    marine.hourly.time,
    marine.hourly.sea_level_height_msl ?? [],
    marineNowIndex === -1 ? TIDE_PAST_HOURS : marineNowIndex,
  )

  return {
    timezone: weather.timezone,
    utcOffsetSeconds: weather.utc_offset_seconds,
    current: {
      ...currentSnapshot,
      pressureTrend: pressureTrendFrom(pressureChange3h),
      pressureChange3h,
    },
    hourly: snapshots.slice(currentIndex, currentIndex + FORECAST_HOURS),
    pastHours: snapshots.slice(Math.max(0, currentIndex - PAST_HOURS), currentIndex),
    tide,
  }
}

// TODO (diario de capturas): getMarineWeatherAt(latitude, longitude, dateTime)
// para obtener las condiciones de una fecha y hora pasadas con los datos históricos de Open-Meteo.
