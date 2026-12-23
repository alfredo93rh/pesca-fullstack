// Tipos de las zonas de pesca. Son el "contrato" que comparten backend y frontend.

export const SPOT_TYPES = ['playa', 'espigon', 'roca'] as const
export type SpotType = (typeof SPOT_TYPES)[number]

// De momento solo hay zonas de mar. En el futuro: 'interior' (ríos, embalses y lagos)
export type WaterType = 'mar'

export interface Spot {
  id: string // UUID generado por el servidor
  name: string
  latitude: number
  longitude: number
  type: SpotType
  waterType: WaterType
  notes?: string
  userId?: string // Futuro: usuarios (tras el proyecto 6)
  isPublic?: boolean // Futuro: compartir zonas
  createdAt: string // Fecha en formato ISO 8601
  updatedAt: string
}

// Datos que envía el cliente para crear una zona
export interface CreateSpotInput {
  name: string
  latitude: number
  longitude: number
  type: SpotType
  notes?: string
}

// Datos para editar una zona: todos los campos son opcionales
export type UpdateSpotInput = Partial<CreateSpotInput>
