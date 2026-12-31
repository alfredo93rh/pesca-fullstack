import { describe, expect, it, vi } from 'vitest'
import { jsonResponse, makeSpot } from '../test/render'
import { ApiClientError, api } from './client'

// El cliente de API es el único sitio del frontend que usa fetch. Aquí se sustituye
// fetch por uno falso para comprobar qué peticiones hace y cómo trata cada respuesta.

function mockFetch(response: Response | Error) {
  const fetchMock = vi.fn(async () => {
    if (response instanceof Error) throw response
    return response
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('cliente de la API', () => {
  it('pide las zonas a /api/v1/spots y devuelve el JSON', async () => {
    const spots = [makeSpot()]
    const fetchMock = mockFetch(jsonResponse(spots))
    await expect(api.getSpots()).resolves.toEqual(spots)
    expect(fetchMock).toHaveBeenCalledWith('/api/v1/spots', expect.objectContaining({ headers: expect.any(Object) }))
  })

  it('crea una zona con POST y el cuerpo en JSON', async () => {
    const fetchMock = mockFetch(jsonResponse(makeSpot(), 201))
    const input = { name: 'Nueva', latitude: 43, longitude: -8, type: 'roca' as const }
    await api.createSpot(input)
    expect(fetchMock).toHaveBeenCalledWith('/api/v1/spots', {
      method: 'POST',
      body: JSON.stringify(input),
      headers: { 'Content-Type': 'application/json' },
    })
  })

  it('codifica el id en la URL, para que no pueda cambiar la ruta', async () => {
    const fetchMock = mockFetch(jsonResponse(makeSpot()))
    await api.getSpot('../admin?x=1')
    expect(fetchMock.mock.calls[0]).toEqual(['/api/v1/spots/..%2Fadmin%3Fx%3D1', expect.any(Object)])
  })

  it('al borrar (204, sin contenido) devuelve undefined', async () => {
    mockFetch(jsonResponse(null, 204))
    await expect(api.deleteSpot('spot-1')).resolves.toBeUndefined()
  })

  it('convierte los errores de la API en ApiClientError con su código y mensaje', async () => {
    mockFetch(jsonResponse({ error: { code: 'NOT_FOUND', message: 'No existe ninguna zona con id x' } }, 404))
    const error = await api.getSpot('x').catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiClientError)
    expect(error).toMatchObject({ status: 404, code: 'NOT_FOUND', message: 'No existe ninguna zona con id x' })
  })

  it('si responde un 5xx que no es de nuestra API (backend apagado), da SERVER_UNAVAILABLE', async () => {
    mockFetch(new Response('<html>Bad Gateway</html>', { status: 502 }))
    await expect(api.getSpots()).rejects.toMatchObject({ status: 502, code: 'SERVER_UNAVAILABLE' })
  })

  it('si no hay conexión, da NETWORK_ERROR con status 0', async () => {
    mockFetch(new TypeError('Failed to fetch'))
    await expect(api.getSpots()).rejects.toMatchObject({
      status: 0,
      code: 'NETWORK_ERROR',
      message: 'No se ha podido conectar con el servidor',
    })
  })

  it('un 4xx sin el formato de nuestra API da UNKNOWN_ERROR', async () => {
    mockFetch(new Response('Forbidden', { status: 403 }))
    await expect(api.getSpots()).rejects.toMatchObject({ status: 403, code: 'UNKNOWN_ERROR' })
  })
})
