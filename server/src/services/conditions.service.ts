import type { Spot } from '../types/spot.js'
import type { Daylight, SpotConditions } from '../types/conditions.js'
import { calculateBestHours } from './bestHours.service.js'
import { calculateFishingIndex } from './fishingIndex.service.js'
import { calculateDaylight } from './sun.service.js'
import { getMarineWeather } from './weather.service.js'

// Junta todo lo necesario para la respuesta de condiciones de una zona:
// los datos del tiempo, el índice de pesca, la marea, el amanecer y el atardecer
// y las mejores horas del día.
export async function getSpotConditions(spot: Spot): Promise<SpotConditions> {
  // De momento todas las zonas son de mar. Con la pesca de interior,
  // aquí se elegiría la función según spot.waterType.
  const weather = await getMarineWeather(spot.latitude, spot.longitude)

  // Amanecer y atardecer de cada día que aparece en la previsión (normalmente hoy y mañana)
  const days = [...new Set(weather.hourly.map((hour) => hour.time.slice(0, 10)))]
  const daylight = days
    .map((day) => calculateDaylight(day, spot.latitude, spot.longitude, weather.utcOffsetSeconds))
    .filter((day): day is Daylight => day !== undefined)

  return {
    spotId: spot.id,
    generatedAt: new Date().toISOString(),
    timezone: weather.timezone,
    current: weather.current,
    hourly: weather.hourly,
    fishingIndex: calculateFishingIndex(weather.current),
    tide: weather.tide,
    bestHours: calculateBestHours({
      hours: weather.hourly,
      pastHours: weather.pastHours,
      tide: weather.tide,
      daylight,
    }),
    daylight,
    source: 'open-meteo',
  }
}
