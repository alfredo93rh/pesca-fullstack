import { vi } from 'vitest'
import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router'
import { PreferencesProvider } from '../context/PreferencesProvider'
import type { Spot } from '../types'

// Pinta un componente con todo lo que necesita alrededor, igual que en main.tsx:
// las preferencias (Context) y el router. MemoryRouter es un router que guarda la URL
// en memoria en lugar de en la barra del navegador: sirve para empezar en cualquier ruta.
export function renderWithProviders(ui: ReactElement, { route = '/' } = {}) {
  return render(
    <PreferencesProvider>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </PreferencesProvider>,
  )
}

// Zona de ejemplo para los tests
export function makeSpot(overrides: Partial<Spot> = {}): Spot {
  return {
    id: 'spot-1',
    name: 'Playa de la Concha',
    latitude: 43.318,
    longitude: -1.987,
    type: 'playa',
    waterType: 'mar',
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
    ...overrides,
  }
}

// Respuesta JSON falsa para simular la API con fetch
export function jsonResponse(body: unknown, status = 200) {
  return new Response(status === 204 ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

// Simula el backend: sustituye fetch y responde según el método y la ruta.
// Las claves son "MÉTODO /ruta" (por ejemplo "GET /api/v1/spots"). Cada valor es
// la respuesta o una función que la crea (para devolver algo distinto en cada llamada).
type Route = Response | (() => Response | Promise<Response>)
export function mockApi(routes: Record<string, Route>) {
  const fetchMock = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    const key = `${init?.method ?? 'GET'} ${String(input)}`
    const route = routes[key]
    if (!route) throw new Error(`Petición no prevista en el test: ${key}`)
    const response = typeof route === 'function' ? await route() : route
    return response.clone()
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}
