import type {
  ApiError,
  CreateSpotInput,
  Spot,
  SpotConditions,
  UpdateSpotInput,
} from '../types'

// Cliente de la API: el ÚNICO sitio del frontend que hace peticiones HTTP.
// Los componentes y hooks nunca usan fetch directamente: llaman a estas funciones,
// que devuelven datos ya tipados con TypeScript.

// URL base de la API. En desarrollo y en Vercel es la misma dirección que la web ("/api/v1").
// Si algún día la API estuviera en otro sitio, basta con definir VITE_API_URL en el .env
const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api/v1'

// Error que lanza el cliente cuando una petición falla.
// Lleva el código HTTP y el código y mensaje de error que devuelve la API.
export class ApiClientError extends Error {
  status: number // 0 si no se ha podido conectar con el servidor
  code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'ApiClientError'
    this.status = status
    this.code = code
  }
}

// Función genérica que hacen todas las peticiones.
// <T> es el tipo de dato que se espera recibir: quien la llama decide cuál es.
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers },
    })
  } catch {
    // fetch solo falla así si no hay conexión o el servidor no responde
    throw new ApiClientError(0, 'NETWORK_ERROR', 'No se ha podido conectar con el servidor')
  }

  // 204 No Content: la petición ha ido bien pero no hay cuerpo (por ejemplo, al borrar)
  if (response.status === 204) return undefined as T

  // Intentamos leer el JSON; si no lo es (por ejemplo, una página de error), queda en null
  const body: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    const apiError = body as ApiError | null

    // Error con el formato de nuestra API: se usa su código y su mensaje
    if (apiError?.error?.code) {
      throw new ApiClientError(response.status, apiError.error.code, apiError.error.message)
    }

    // Error 5xx sin el formato de la API: no ha respondido nuestro servidor, sino algo
    // intermedio (por ejemplo, el proxy de Vite cuando el backend está apagado)
    if (response.status >= 500) {
      throw new ApiClientError(
        response.status,
        'SERVER_UNAVAILABLE',
        'El servidor no está disponible en este momento. Inténtalo de nuevo en unos segundos.',
      )
    }

    throw new ApiClientError(response.status, 'UNKNOWN_ERROR', `Error inesperado (${response.status})`)
  }

  return body as T
}

// Funciones de la API, una por endpoint (ver docs/api.md)
export const api = {
  getSpots: () => request<Spot[]>('/spots'),

  getSpot: (id: string) => request<Spot>(`/spots/${encodeURIComponent(id)}`),

  createSpot: (input: CreateSpotInput) =>
    request<Spot>('/spots', { method: 'POST', body: JSON.stringify(input) }),

  updateSpot: (id: string, input: UpdateSpotInput) =>
    request<Spot>(`/spots/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),

  deleteSpot: (id: string) =>
    request<void>(`/spots/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getSpotConditions: (id: string) =>
    request<SpotConditions>(`/spots/${encodeURIComponent(id)}/conditions`),
}
