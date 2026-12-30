import type { Spot } from '../types/spot.js'
import type { SpotConditions } from '../types/conditions.js'
import { calculateFishingIndex } from './fishingIndex.service.js'
import { getMarineWeather } from './weather.service.js'

// Junta todo lo necesario para la respuesta de condiciones de una zona:
// los datos del tiempo, el índice de pesca y la marea.
export async function getSpotConditions(spot: Spot): Promise<SpotConditions> {
  // De momento todas las zonas son de mar. Con la pesca de interior,
  // aquí se elegiría la función según spot.waterType.
  const weather = await getMarineWeather(spot.latitude, spot.longitude)

  return {
    spotId: spot.id,
    generatedAt: new Date().toISOString(),
    timezone: weather.timezone,
    current: weather.current,
    hourly: weather.hourly,
    fishingIndex: calculateFishingIndex(weather.current),
    tide: weather.tide,
    source: 'open-meteo',
  }
}
