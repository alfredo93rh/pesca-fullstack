import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { jsonResponse, makeSpot, mockApi, renderWithProviders } from '../test/render'
import { HomePage } from './HomePage'

const spots = [
  makeSpot({ id: '1', name: 'Rocas de Cabo de Gata', type: 'roca' }),
  makeSpot({ id: '2', name: 'Playa de la Concha', type: 'playa' }),
  makeSpot({ id: '3', name: 'Espigón de la Malvarrosa', type: 'espigon' }),
]

describe('HomePage (Mis zonas)', () => {
  it('muestra "Cargando zonas…" y después las zonas ordenadas por nombre', async () => {
    mockApi({ 'GET /api/v1/spots': jsonResponse(spots) })
    renderWithProviders(<HomePage />)

    expect(screen.getByRole('status')).toHaveTextContent('Cargando zonas…')
    const names = (await screen.findAllByRole('heading', { level: 3 })).map((h) => h.textContent)
    expect(names).toEqual(['Espigón de la Malvarrosa', 'Playa de la Concha', 'Rocas de Cabo de Gata'])
  })

  it('el buscador filtra por nombre sin distinguir mayúsculas', async () => {
    const user = userEvent.setup()
    mockApi({ 'GET /api/v1/spots': jsonResponse(spots) })
    renderWithProviders(<HomePage />)

    await user.type(await screen.findByLabelText('Buscar zona por nombre'), 'CONCHA')
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['Playa de la Concha'])

    await user.clear(screen.getByLabelText('Buscar zona por nombre'))
    await user.type(screen.getByLabelText('Buscar zona por nombre'), 'no existe')
    expect(screen.getByText('Ninguna zona coincide con los filtros.')).toBeInTheDocument()
  })

  it('sin zonas invita a crear la primera y no muestra el buscador', async () => {
    mockApi({ 'GET /api/v1/spots': jsonResponse([]) })
    renderWithProviders(<HomePage />)
    expect(await screen.findByText(/Todavía no tienes zonas/)).toBeInTheDocument()
    expect(screen.queryByLabelText('Buscar zona por nombre')).not.toBeInTheDocument()
  })

  it('si la API falla muestra el error y "Reintentar" vuelve a pedir las zonas', async () => {
    const user = userEvent.setup()
    let calls = 0
    const fetchMock = mockApi({
      'GET /api/v1/spots': () => {
        calls += 1
        return calls === 1 ? new Response('Bad Gateway', { status: 502 }) : jsonResponse(spots)
      },
    })
    renderWithProviders(<HomePage />)

    expect(await screen.findByRole('alert')).toHaveTextContent('El servidor no está disponible')
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))
    await waitFor(() => expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3))
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})

describe('HomePage: filtros y orden', () => {
  const many = [
    makeSpot({ id: '1', name: 'Rocas de Cabo de Gata', type: 'roca', latitude: 36.722, longitude: -2.193, createdAt: '2026-12-10T10:00:00.000Z' }),
    makeSpot({ id: '2', name: 'Playa de la Concha', type: 'playa', latitude: 43.318, longitude: -1.987, createdAt: '2026-12-01T10:00:00.000Z' }),
    makeSpot({ id: '3', name: 'Playa de Zarautz', type: 'playa', latitude: 43.284, longitude: -2.17, createdAt: '2026-12-20T10:00:00.000Z' }),
  ]
  const names = () => screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)

  it('filtra por tipo de sitio y cuenta las zonas que se ven', async () => {
    const user = userEvent.setup()
    mockApi({ 'GET /api/v1/spots': jsonResponse(many) })
    renderWithProviders(<HomePage />)

    expect(await screen.findByText('3 zonas')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Playa' }))
    expect(names()).toEqual(['Playa de la Concha', 'Playa de Zarautz'])
    expect(screen.getByText('2 de 3 zonas')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Playa' })).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: 'Todos' }))
    expect(names()).toHaveLength(3)
  })

  it('ordena por las más recientes', async () => {
    const user = userEvent.setup()
    mockApi({ 'GET /api/v1/spots': jsonResponse(many) })
    renderWithProviders(<HomePage />)
    await user.selectOptions(await screen.findByLabelText('Ordenar por'), 'recientes')
    expect(names()).toEqual(['Playa de Zarautz', 'Rocas de Cabo de Gata', 'Playa de la Concha'])
  })

  it('"Más cerca de mí" pide la ubicación, ordena y muestra la distancia', async () => {
    const user = userEvent.setup()
    // El usuario está en Bilbao
    const getCurrentPosition = vi.fn((success: PositionCallback) =>
      success({ coords: { latitude: 43.263, longitude: -2.935, accuracy: 20 } } as GeolocationPosition),
    )
    vi.stubGlobal('navigator', { ...navigator, geolocation: { getCurrentPosition } })
    mockApi({ 'GET /api/v1/spots': jsonResponse(many) })
    renderWithProviders(<HomePage />)

    await user.selectOptions(await screen.findByLabelText('Ordenar por'), 'cerca')
    expect(getCurrentPosition).toHaveBeenCalledTimes(1)
    expect(names()).toEqual(['Playa de Zarautz', 'Playa de la Concha', 'Rocas de Cabo de Gata'])
    expect(screen.getByText('a 62 km')).toBeInTheDocument()
  })

  it('si no se da permiso de ubicación, lo explica y ordena por nombre', async () => {
    const user = userEvent.setup()
    const getCurrentPosition = vi.fn((_success: PositionCallback, error: PositionErrorCallback) =>
      error({ code: 1, PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 } as GeolocationPositionError),
    )
    vi.stubGlobal('navigator', { ...navigator, geolocation: { getCurrentPosition } })
    mockApi({ 'GET /api/v1/spots': jsonResponse(many) })
    renderWithProviders(<HomePage />)

    await user.selectOptions(await screen.findByLabelText('Ordenar por'), 'cerca')
    expect(screen.getByText(/No has dado permiso para usar tu ubicación.*Mientras, se ordenan por nombre/)).toBeInTheDocument()
    expect(names()).toEqual(['Playa de la Concha', 'Playa de Zarautz', 'Rocas de Cabo de Gata'])
  })

  it('al llegar con "orden=cerca" en la dirección, ofrece usar la ubicación (no la pide sola)', async () => {
    const getCurrentPosition = vi.fn()
    vi.stubGlobal('navigator', { ...navigator, geolocation: { getCurrentPosition } })
    mockApi({ 'GET /api/v1/spots': jsonResponse(many) })
    renderWithProviders(<HomePage />, { route: '/?orden=cerca' })
    expect(await screen.findByRole('button', { name: 'Usar mi ubicación para ordenar por cercanía' })).toBeInTheDocument()
    expect(getCurrentPosition).not.toHaveBeenCalled()
  })

  it('recupera los filtros de la dirección y "Quitar filtros" los borra', async () => {
    const user = userEvent.setup()
    mockApi({ 'GET /api/v1/spots': jsonResponse(many) })
    renderWithProviders(<HomePage />, { route: '/?tipo=playa&q=zarautz' })

    expect(await screen.findByLabelText('Buscar zona por nombre')).toHaveValue('zarautz')
    expect(names()).toEqual(['Playa de Zarautz'])
    await user.click(screen.getByRole('button', { name: 'Quitar filtros' }))
    expect(names()).toHaveLength(3)
    expect(screen.getByLabelText('Buscar zona por nombre')).toHaveValue('')
    expect(screen.queryByRole('button', { name: 'Quitar filtros' })).not.toBeInTheDocument()
  })
})
