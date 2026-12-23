// Tipos de las condiciones meteorológicas que devuelve la API.
// Son independientes de Open-Meteo: si mañana cambia el proveedor, estos tipos no cambian.

export interface MarineConditions {
  waveHeight: number // m
  wavePeriod: number // s
  waveDirection: number // grados (de dónde vienen las olas)
  seaTemperature: number // °C
}

// Condiciones en una hora concreta
export interface ConditionsSnapshot {
  time: string // Fecha y hora local de la zona (ISO 8601, sin zona horaria)
  airTemperature: number // °C
  pressure: number // hPa (a nivel del mar)
  windSpeed: number // km/h
  windGusts: number // km/h
  windDirection: number // grados
  precipitation: number // mm
  marine?: MarineConditions // Solo en zonas de mar (preparado para pesca de interior)
}

export type PressureTrend = 'sube' | 'baja' | 'estable'

export interface CurrentConditions extends ConditionsSnapshot {
  pressureTrend: PressureTrend
  pressureChange3h: number // hPa de diferencia respecto a hace 3 horas
}

export type FishingLevel = 'buena' | 'regular' | 'mala'

export interface FishingIndex {
  level: FishingLevel
  reasons: string[] // Por qué se ha dado esa valoración (un motivo por factor)
  warnings: string[] // Avisos que conviene destacar al usuario (por ejemplo, rachas fuertes)
}

// Respuesta de GET /api/v1/spots/:id/conditions
export interface SpotConditions {
  spotId: string
  generatedAt: string
  timezone: string
  current: CurrentConditions
  hourly: ConditionsSnapshot[] // Próximas 24 horas
  fishingIndex: FishingIndex
  source: 'open-meteo'
}
