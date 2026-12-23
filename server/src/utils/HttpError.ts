// Error con código HTTP. Se lanza desde cualquier capa (validación, services…)
// y el middleware de errores lo convierte en una respuesta JSON.
export class HttpError extends Error {
  status: number
  code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.code = code
  }
}

export const badRequest = (message: string) => new HttpError(400, 'VALIDATION_ERROR', message)
export const notFound = (message: string) => new HttpError(404, 'NOT_FOUND', message)
export const upstreamError = (message: string) => new HttpError(502, 'UPSTREAM_ERROR', message)
