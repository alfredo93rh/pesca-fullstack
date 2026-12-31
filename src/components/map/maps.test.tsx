import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { HomePage } from '../../pages/HomePage'
import { jsonResponse, makeSpot, mockApi, renderWithProviders } from '../../test/render'
import { SpotForm } from '../spots/SpotForm'

// jsdom no tiene tamaño de pantalla ni dibuja nada, así que Leaflet no puede funcionar
// de verdad aquí: no se puede hacer clic en un punto del mapa. Los mapas se sustituyen
// por componentes falsos que hacen lo mismo que el usuario (elegir un punto) y así se
// prueba lo que hace la app con ese punto. El mapa real se probó en Chrome
// (docs/testing.md, apartado 16).
vi.mock('./index', () => ({
  LocationPickerMap: ({ value, onChange }: { value: { latitude: number; longitude: number } | null; onChange: (l: object) => void }) => (
    <div data-testid="picker-map">
      <p>Punto del mapa: {value ? `${value.latitude}, ${value.longitude}` : 'ninguno'}</p>
      <button type="button" onClick={() => onChange({ latitude: 36.72201, longitude: -2.19315 })}>
        Tocar el mapa en Cabo de Gata
      </button>
    </div>
  ),
  SpotsMap: ({ spots }: { spots: { name: string }[] }) => (
    <div data-testid="spots-map">Mapa con {spots.map((spot) => spot.name).join(', ')}</div>
  ),
}))

describe('Mapa en el formulario', () => {
  function renderForm() {
    const onSubmit = vi.fn()
    renderWithProviders(<SpotForm submitLabel="Crear zona" submitting={false} serverError={null} onSubmit={onSubmit} onCancel={vi.fn()} />)
    return { onSubmit, user: userEvent.setup() }
  }

  it('empieza cerrado y se abre con "Elegir en el mapa"', async () => {
    const { user } = renderForm()
    expect(screen.queryByTestId('picker-map')).not.toBeInTheDocument()

    const toggle = screen.getByRole('button', { name: 'Elegir en el mapa' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)

    expect(await screen.findByTestId('picker-map')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ocultar el mapa' })).toHaveAttribute('aria-expanded', 'true')
  })

  it('el punto elegido en el mapa rellena la ubicación y se guarda con la zona', async () => {
    const { user, onSubmit } = renderForm()
    await user.click(screen.getByRole('button', { name: 'Elegir en el mapa' }))
    await user.click(await screen.findByRole('button', { name: 'Tocar el mapa en Cabo de Gata' }))

    expect(screen.getByLabelText('O pega la ubicación de Google Maps')).toHaveValue('36.72201, -2.19315')

    await user.type(screen.getByLabelText('Nombre'), 'Rocas')
    await user.selectOptions(screen.getByLabelText('Tipo de sitio'), 'roca')
    await user.click(screen.getByRole('button', { name: 'Crear zona' }))
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ latitude: 36.72201, longitude: -2.19315 }))
  })

  it('lo que se escribe o se pega en el campo aparece en el mapa', async () => {
    const { user } = renderForm()
    await user.type(screen.getByLabelText('O pega la ubicación de Google Maps'), '43.318, -1.987')
    await user.click(screen.getByRole('button', { name: 'Elegir en el mapa' }))
    expect(await screen.findByText('Punto del mapa: 43.318, -1.987')).toBeInTheDocument()

    await user.clear(screen.getByLabelText('O pega la ubicación de Google Maps'))
    await user.type(screen.getByLabelText('O pega la ubicación de Google Maps'), 'esto no es una ubicación')
    expect(screen.getByText('Punto del mapa: ninguno')).toBeInTheDocument()
  })
})

describe('Vista de mapa en Mis zonas', () => {
  const spots = [makeSpot({ id: '1', name: 'Playa de la Concha' }), makeSpot({ id: '2', name: 'Rocas de Cabo de Gata', type: 'roca' })]

  it('cambia entre lista y mapa, y el mapa muestra las zonas que se ven', async () => {
    const user = userEvent.setup()
    mockApi({ 'GET /api/v1/spots': jsonResponse(spots) })
    renderWithProviders(<HomePage />)

    await user.click(await screen.findByRole('button', { name: 'Mapa' }))
    expect(await screen.findByTestId('spots-map')).toHaveTextContent('Mapa con Playa de la Concha, Rocas de Cabo de Gata')
    expect(screen.getByRole('button', { name: 'Mapa' })).toHaveAttribute('aria-pressed', 'true')

    // El buscador también filtra las zonas del mapa
    await user.type(screen.getByLabelText('Buscar zona por nombre'), 'rocas')
    expect(screen.getByTestId('spots-map')).toHaveTextContent('Mapa con Rocas de Cabo de Gata')

    await user.click(screen.getByRole('button', { name: 'Lista' }))
    expect(screen.queryByTestId('spots-map')).not.toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
  })

  it('con ?vista=mapa en la dirección se abre directamente el mapa', async () => {
    mockApi({ 'GET /api/v1/spots': jsonResponse(spots) })
    renderWithProviders(<HomePage />, { route: '/?vista=mapa' })
    await waitFor(() => expect(screen.getByTestId('spots-map')).toBeInTheDocument())
  })

  it('si la búsqueda no encuentra nada, enseña el mensaje en lugar de un mapa vacío', async () => {
    const user = userEvent.setup()
    mockApi({ 'GET /api/v1/spots': jsonResponse(spots) })
    renderWithProviders(<HomePage />, { route: '/?vista=mapa' })
    await user.type(await screen.findByLabelText('Buscar zona por nombre'), 'nada')
    expect(screen.queryByTestId('spots-map')).not.toBeInTheDocument()
    expect(screen.getByText('Ninguna zona coincide con los filtros.')).toBeInTheDocument()
  })
})
