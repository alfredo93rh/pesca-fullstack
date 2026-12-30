import { ApiClientError } from '../api/client'

// Convierte cualquier error en un mensaje que se pueda mostrar al usuario
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message
  return 'Ha ocurrido un error inesperado.'
}

// Código del error de la API ('NOT_FOUND', 'NO_MARINE_DATA'…), si lo hay
export function getErrorCode(error: unknown): string | null {
  return error instanceof ApiClientError ? error.code : null
}
