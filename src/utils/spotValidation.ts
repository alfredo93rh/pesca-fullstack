import type { CreateSpotInput, SpotType } from '../types'
import { parseLocation } from './location'

// Mismos límites que valida el backend (server/src/validators/spot.validator.ts).
// El frontend valida para avisar al momento; el backend vuelve a validar siempre,
// porque nunca hay que fiarse de lo que llega por la red.
export const NAME_MAX = 60
export const NOTES_MAX = 500

// Valores del formulario: todo son textos, tal y como los escribe el usuario
export interface SpotFormValues {
  name: string
  type: SpotType | ''
  location: string
  notes: string
}

export type SpotFormErrors = Partial<Record<keyof SpotFormValues, string>>

export interface ValidationResult {
  errors: SpotFormErrors
  data: CreateSpotInput | null // Datos listos para enviar a la API (null si hay errores)
}

export function validateSpotForm(values: SpotFormValues): ValidationResult {
  const errors: SpotFormErrors = {}

  const name = values.name.trim()
  if (name === '') errors.name = 'Ponle un nombre a la zona.'
  else if (name.length > NAME_MAX) errors.name = `El nombre no puede tener más de ${NAME_MAX} caracteres.`

  if (values.type === '') errors.type = 'Elige el tipo de sitio.'

  const location = parseLocation(values.location)
  if (!location.ok) errors.location = location.error

  const notes = values.notes.trim()
  if (notes.length > NOTES_MAX) errors.notes = `Las notas no pueden tener más de ${NOTES_MAX} caracteres.`

  if (Object.keys(errors).length > 0 || !location.ok || values.type === '') {
    return { errors, data: null }
  }

  return {
    errors,
    data: {
      name,
      type: values.type,
      latitude: location.location.latitude,
      longitude: location.location.longitude,
      // Al editar, "" borra las notas; al crear, el backend lo trata como "sin notas"
      notes,
    },
  }
}
