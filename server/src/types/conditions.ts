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

// Marea. Sale del nivel del mar que calcula Open-Meteo (incluye la marea astronómica
// y el efecto de la presión). Es orientativa: no sirve para navegar.
export type TideState = 'subiendo' | 'bajando' | 'pleamar' | 'bajamar'

export interface TideEvent {
  type: 'pleamar' | 'bajamar'
  time: string // Fecha y hora local de la zona (ISO 8601, sin zona horaria), aproximada a 5 minutos
  height: number // m respecto al nivel medio del mar (no al cero de las tablas oficiales)
  change: number // m que sube (pleamar) o baja (bajamar) el agua desde la marea anterior; siempre positivo
}

export interface TideInfo {
  state: TideState
  height: number // Nivel actual, en m respecto al nivel medio del mar
  events: TideEvent[] // Próximas pleamares y bajamares (unas 36 horas)
  range: number // m de diferencia entre el nivel más alto y el más bajo de las próximas 24 horas
  significant: boolean // false si la marea es tan pequeña que apenas se nota (Mediterráneo)
}

// Amanecer y atardecer de un día (horas locales de la zona, aproximadas al minuto)
export interface Daylight {
  date: string // "2026-07-15"
  sunrise: string // "2026-07-15T06:42"
  sunset: string // "2026-07-15T21:46"
}

// Mejores horas para pescar en las próximas 24 horas (ver docs/design.md, apartado 8.2).
// Cada hora recibe una puntuación de 0 a 5 y las horas seguidas con buena puntuación
// se juntan en franjas.
export type BestHoursRating = 'muy buena' | 'buena' | 'aceptable'

export interface BestHoursWindow {
  start: string // Primera hora de la franja (hora local, "2026-07-15T19:00")
  end: string // Cuándo termina: la última hora más una ("2026-07-15T22:00")
  rating: BestHoursRating
  score: number // Puntuación de la mejor hora de la franja (de 0 a 5)
  reasons: string[] // Qué hace buena la franja ("Marea subiendo", "Atardecer"…)
}

export interface BestHours {
  windows: BestHoursWindow[] // Como mucho 3, por orden de hora. Vacío si no hay ninguna hora buena
  maxScore: number // Puntuación máxima posible (5), para mostrarla en la interfaz
}

// Respuesta de GET /api/v1/spots/:id/conditions
export interface SpotConditions {
  spotId: string
  generatedAt: string
  timezone: string
  current: CurrentConditions
  hourly: ConditionsSnapshot[] // Próximas 24 horas
  fishingIndex: FishingIndex
  tide?: TideInfo // Solo si Open-Meteo tiene datos del nivel del mar para la zona
  bestHours: BestHours
  daylight: Daylight[] // Amanecer y atardecer de los días de la previsión (hoy y mañana)
  source: 'open-meteo'
}
