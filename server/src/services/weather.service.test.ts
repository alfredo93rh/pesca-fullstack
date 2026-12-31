import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  NOW,
  forecastResponse,
  inlandMarineResponse,
  marineResponse,
  mockOpenMeteo,
  mockOpenMeteoError,
  mockOpenMeteoNetworkError,
} from '../test/openMeteo.js'
import { HttpError } from '../utils/HttpError.js'
import { getMarineWeather } from './weather.service.js'

// weather.service es el único sitio que habla con Open-Meteo.
// Aquí se comprueba que pide lo que tiene que pedir y que convierte bien las respuestas.

beforeEach(() => {
  // Solo se falsea la fecha: los temporizadores siguen siendo reales
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(NOW)
  vi.spyOn(console, 'error').mockImplementation(() => {}) // Los errores esperados no ensucian la salida
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('getMarineWeather', () => {
  it('pide a la vez la API meteorológica y la marina con las coordenadas de la zona', async () => {
    const fetchMock = mockOpenMeteo()
    await getMarineWeather(43.318, -1.987)

    expect(fetchMock).toHaveBeenCalledTimes(2)
    const urls = fetchMock.mock.calls.map(([url]) => new URL(String(url)))
    for (const url of urls) {
      expect(url.searchParams.get('latitude')).toBe('43.318')
      expect(url.searchParams.get('longitude')).toBe('-1.987')
      expect(url.searchParams.get('timezone')).toBe('auto')
    }
    const marine = urls.find((url) => url.hostname.startsWith('marine'))!
    expect(marine.searchParams.get('hourly')).toContain('sea_level_height_msl')
    expect(marine.searchParams.get('cell_selection')).toBe('sea')
  })

  it('devuelve la hora actual de la zona y las 24 horas siguientes', async () => {
    mockOpenMeteo()
    const weather = await getMarineWeather(43.318, -1.987)

    expect(weather.timezone).toBe('Europe/Madrid')
    expect(weather.current.time).toBe('2026-07-15T12:00') // 10:20 UTC = 12:20 en Madrid
    expect(weather.hourly).toHaveLength(24)
    expect(weather.hourly[0].time).toBe(weather.current.time)
    expect(weather.hourly[23].time).toBe('2026-07-16T11:00')
  })

  it('combina el tiempo y el mar de cada hora y redondea los valores', async () => {
    mockOpenMeteo(
      forecastResponse({ wind: () => 12.345, temperature: () => 21.06 }),
      marineResponse({ waveHeight: () => 0.8765 }),
    )
    const { current } = await getMarineWeather(43.318, -1.987)
    expect(current.windSpeed).toBe(12.3)
    expect(current.airTemperature).toBe(21.1)
    expect(current.marine).toEqual({ waveHeight: 0.88, wavePeriod: 7, waveDirection: 300, seaTemperature: 22 })
  })

  it('calcula la tendencia de la presión de las últimas 3 horas', async () => {
    // La presión baja 0,8 hPa cada hora: en 3 horas, -2,4 hPa
    mockOpenMeteo(forecastResponse({ pressure: (h) => 1015 - 0.8 * h }))
    const { current } = await getMarineWeather(43.318, -1.987)
    expect(current.pressureChange3h).toBe(-2.4)
    expect(current.pressureTrend).toBe('baja')
  })

  it('incluye la marea cuando hay datos del nivel del mar', async () => {
    mockOpenMeteo()
    const { tide } = await getMarineWeather(43.318, -1.987)
    expect(tide?.significant).toBe(true)
    expect(tide?.events.length).toBeGreaterThan(0)
  })

  it('en una zona sin datos del mar lanza el error 400 NO_MARINE_DATA', async () => {
    mockOpenMeteo(forecastResponse(), inlandMarineResponse())
    await expect(getMarineWeather(40.4, -3.7)).rejects.toMatchObject({ status: 400, code: 'NO_MARINE_DATA' })
  })

  it('si Open-Meteo devuelve un error, lanza 502 UPSTREAM_ERROR', async () => {
    mockOpenMeteoError(503)
    const error = await getMarineWeather(43.318, -1.987).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(HttpError)
    expect(error).toMatchObject({ status: 502, code: 'UPSTREAM_ERROR' })
  })

  it('si no hay conexión con Open-Meteo, lanza 502 con un mensaje claro', async () => {
    mockOpenMeteoNetworkError()
    await expect(getMarineWeather(43.318, -1.987)).rejects.toMatchObject({
      status: 502,
      message: 'No se ha podido conectar con el servicio meteorológico',
    })
  })
})
