// Formato común de las respuestas de error de la API
export interface ApiError {
  error: {
    code: string // Por ejemplo: 'VALIDATION_ERROR', 'NOT_FOUND'
    message: string // Mensaje legible para mostrar al usuario
  }
}
