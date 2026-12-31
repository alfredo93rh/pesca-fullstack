import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { describe, expect, it } from 'vitest'
import { makeConditions } from '../test/conditions'
import { jsonResponse, makeSpot, mockApi, renderWithProviders } from '../test/render'
import { SpotDetailPage } from './SpotDetailPage'

const spot = makeSpot({ notes: 'Mejor con marea subiendo' })

// La página de detalle necesita la ruta /spots/:id para leer el id con useParams
function renderDetail() {
  return renderWithProviders(
    <Routes>
      <Route path="/" element={<h1>Mis zonas</h1>} />
      <Route path="/spots/:id" element={<SpotDetailPage />} />
    </Routes>,
    { route: '/spots/spot-1' },
  )
}

describe('SpotDetailPage', () => {
  it('muestra la zona y después sus condiciones, índice de pesca, marea y previsión', async () => {
    mockApi({
      'GET /api/v1/spots/spot-1': jsonResponse(spot),
      'GET /api/v1/spots/spot-1/conditions': jsonResponse(makeConditions()),
    })
    renderDetail()

    expect(await screen.findByRole('heading', { level: 1, name: 'Playa de la Concha' })).toBeInTheDocument()
    expect(screen.getByText('Mejor con marea subiendo')).toBeInTheDocument()
    expect(await screen.findByText('Pesca: Buena')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Condiciones ahora' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Mejores horas para pescar' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Marea' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Próximas 24 horas' })).toBeInTheDocument()
    // Hora de la consulta en la zona horaria de la zona (10:05 UTC = 12:05 en Madrid en verano)
    expect(screen.getByText(/Actualizado a las 12:05/)).toBeInTheDocument()
  })

  it('si la zona no existe muestra el error y un enlace para volver', async () => {
    mockApi({
      'GET /api/v1/spots/spot-1': jsonResponse({ error: { code: 'NOT_FOUND', message: 'No existe ninguna zona con id spot-1' } }, 404),
    })
    renderDetail()
    expect(await screen.findByRole('alert')).toHaveTextContent('No existe ninguna zona con id spot-1')
    expect(screen.getByRole('link', { name: 'Volver a mis zonas' })).toBeInTheDocument()
  })

  it('si la zona está en tierra, ofrece corregir la ubicación en lugar de reintentar', async () => {
    mockApi({
      'GET /api/v1/spots/spot-1': jsonResponse(spot),
      'GET /api/v1/spots/spot-1/conditions': jsonResponse(
        { error: { code: 'NO_MARINE_DATA', message: 'No hay datos marinos para esta ubicación.' } },
        400,
      ),
    })
    renderDetail()
    expect(await screen.findByText(/Esta ubicación no tiene datos del mar/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Corregir la ubicación' })).toHaveAttribute('href', '/spots/spot-1/edit')
    expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()
  })

  it('borrar pide confirmación, llama a la API y vuelve a Mis zonas', async () => {
    const user = userEvent.setup()
    const fetchMock = mockApi({
      'GET /api/v1/spots/spot-1': jsonResponse(spot),
      'GET /api/v1/spots/spot-1/conditions': jsonResponse(makeConditions()),
      'DELETE /api/v1/spots/spot-1': jsonResponse(null, 204),
    })
    renderDetail()

    await user.click(await screen.findByRole('button', { name: 'Borrar zona' }))
    const dialog = screen.getByRole('dialog', { name: '¿Borrar esta zona?' })
    await user.click(within(dialog).getByRole('button', { name: 'Borrar' }))

    expect(await screen.findByRole('heading', { name: 'Mis zonas' })).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('/api/v1/spots/spot-1', expect.objectContaining({ method: 'DELETE' }))
  })

  it('si el borrado falla, el error se ve dentro del modal y la zona sigue', async () => {
    const user = userEvent.setup()
    mockApi({
      'GET /api/v1/spots/spot-1': jsonResponse(spot),
      'GET /api/v1/spots/spot-1/conditions': jsonResponse(makeConditions()),
      'DELETE /api/v1/spots/spot-1': () => {
        throw new TypeError('Failed to fetch')
      },
    })
    renderDetail()

    await user.click(await screen.findByRole('button', { name: 'Borrar zona' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Borrar' }))
    expect(await within(screen.getByRole('dialog')).findByText('No se ha podido conectar con el servidor')).toBeInTheDocument()
  })
})
