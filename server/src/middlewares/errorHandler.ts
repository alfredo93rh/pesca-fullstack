import type { NextFunction, Request, Response } from 'express'
import type { ApiError } from '../types/api.js'
import { HttpError } from '../utils/HttpError.js'

// Responde 404 a cualquier ruta de la API que no exista
export function notFoundHandler(req: Request, res: Response<ApiError>) {
  res.status(404).json({
    error: { code: 'NOT_FOUND', message: `La ruta ${req.method} ${req.originalUrl.split('?')[0]} no existe` },
  })
}

// Middleware de errores: recoge cualquier error lanzado en las rutas
// y lo convierte en una respuesta JSON con el formato común ApiError.
// Express lo reconoce como middleware de errores porque tiene 4 parámetros.
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response<ApiError>,
  _next: NextFunction,
) {
  // Errores controlados (validación, no encontrado…)
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message } })
    return
  }

  // JSON mal formado en el cuerpo de la petición
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({
      error: { code: 'INVALID_JSON', message: 'El cuerpo de la petición no es un JSON válido' },
    })
    return
  }

  // Error no previsto: se registra en la consola del servidor
  // y al cliente se le da un mensaje genérico, sin detalles internos
  console.error(err)
  res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Ha ocurrido un error inesperado en el servidor' },
  })
}
