import { SPOT_TYPES } from '../types/spot.js'
import type { CreateSpotInput, SpotType, UpdateSpotInput } from '../types/spot.js'
import { badRequest } from '../utils/HttpError.js'

// Validación de los datos que llegan del cliente (la "frontera de red").
// Nunca hay que fiarse de lo que envía el cliente: se comprueba todo aquí
// antes de pasarlo al service. Si algo no es válido se lanza un error 400.

const NAME_MAX = 60
const NOTES_MAX = 500

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// Redondea a 5 decimales (precisión de aproximadamente 1 metro)
function roundCoordinate(value: number): number {
  return Math.round(value * 100_000) / 100_000
}

function validateName(value: unknown): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw badRequest('El nombre es obligatorio')
  }
  const name = value.trim()
  if (name.length > NAME_MAX) {
    throw badRequest(`El nombre no puede tener más de ${NAME_MAX} caracteres`)
  }
  return name
}

function validateCoordinate(value: unknown, field: 'latitude' | 'longitude'): number {
  const [label, max] = field === 'latitude' ? ['latitud', 90] : ['longitud', 180]
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw badRequest(`La ${label} debe ser un número`)
  }
  if (value < -max || value > max) {
    throw badRequest(`La ${label} debe estar entre -${max} y ${max}`)
  }
  return roundCoordinate(value)
}

function validateType(value: unknown): SpotType {
  if (typeof value !== 'string' || !SPOT_TYPES.includes(value as SpotType)) {
    throw badRequest(`El tipo de zona debe ser uno de: ${SPOT_TYPES.join(', ')}`)
  }
  return value as SpotType
}

function validateNotes(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined
  if (typeof value !== 'string') throw badRequest('Las notas deben ser texto')
  const notes = value.trim()
  if (notes.length > NOTES_MAX) {
    throw badRequest(`Las notas no pueden tener más de ${NOTES_MAX} caracteres`)
  }
  return notes === '' ? undefined : notes
}

// Valida el cuerpo de POST /spots: todos los campos obligatorios
export function validateCreateSpot(body: unknown): CreateSpotInput {
  if (!isPlainObject(body)) throw badRequest('El cuerpo de la petición debe ser un objeto JSON')

  const input: CreateSpotInput = {
    name: validateName(body.name),
    latitude: validateCoordinate(body.latitude, 'latitude'),
    longitude: validateCoordinate(body.longitude, 'longitude'),
    type: validateType(body.type),
  }
  const notes = validateNotes(body.notes)
  if (notes !== undefined) input.notes = notes
  return input
}

// Valida el cuerpo de PATCH /spots/:id: solo se validan los campos que vengan,
// pero tiene que venir al menos uno
export function validateUpdateSpot(body: unknown): UpdateSpotInput {
  if (!isPlainObject(body)) throw badRequest('El cuerpo de la petición debe ser un objeto JSON')

  const input: UpdateSpotInput = {}
  if (body.name !== undefined) input.name = validateName(body.name)
  if (body.latitude !== undefined) input.latitude = validateCoordinate(body.latitude, 'latitude')
  if (body.longitude !== undefined) input.longitude = validateCoordinate(body.longitude, 'longitude')
  if (body.type !== undefined) input.type = validateType(body.type)
  if (body.notes !== undefined) input.notes = validateNotes(body.notes) ?? ''

  if (Object.keys(input).length === 0) {
    throw badRequest('Debes enviar al menos un campo para modificar')
  }
  return input
}
