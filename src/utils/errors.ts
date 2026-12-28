import { ApiClientError } from '../api/client'

// Convierte cualquier error en un mensaje que se pueda mostrar al usuario
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message
  return 'Ha ocurrido un error inesperado.'
}
