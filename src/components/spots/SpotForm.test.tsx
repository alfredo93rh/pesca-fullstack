import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '../../test/render'
import { SpotForm } from './SpotForm'

function renderForm(props: Partial<Parameters<typeof SpotForm>[0]> = {}) {
  const onSubmit = vi.fn()
  const onCancel = vi.fn()
  renderWithProviders(
    <SpotForm submitLabel="Crear zona" submitting={false} serverError={null} onSubmit={onSubmit} onCancel={onCancel} {...props} />,
  )
  return { onSubmit, onCancel, user: userEvent.setup() }
}

describe('SpotForm', () => {
  it('no muestra errores hasta que se intenta guardar', async () => {
    const { user, onSubmit } = renderForm()
    expect(screen.queryByText('Ponle un nombre a la zona.')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Crear zona' }))
    expect(screen.getByText('Revisa los campos marcados en rojo.')).toBeInTheDocument()
    expect(screen.getByText('Ponle un nombre a la zona.')).toBeInTheDocument()
    expect(screen.getByText('Elige el tipo de sitio.')).toBeInTheDocument()
    expect(screen.getByText('La ubicación es obligatoria.')).toBeInTheDocument()
    expect(screen.getByLabelText('Nombre')).toHaveAttribute('aria-invalid', 'true')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('con los datos correctos envía la zona ya convertida para la API', async () => {
    const { user, onSubmit } = renderForm()
    await user.type(screen.getByLabelText('Nombre'), 'Espigón del puerto')
    await user.selectOptions(screen.getByLabelText('Tipo de sitio'), 'espigon')
    await user.type(screen.getByLabelText('O pega la ubicación de Google Maps'), '43,36 -8,41')
    await user.type(screen.getByLabelText('Notas (opcional)'), 'Mejor al amanecer')

    // Vista previa: la ubicación se ha entendido
    expect(screen.getByRole('link', { name: 'Comprobar en el mapa' })).toHaveAttribute(
      'href',
      'https://www.google.com/maps/search/?api=1&query=43.36,-8.41',
    )

    await user.click(screen.getByRole('button', { name: 'Crear zona' }))
    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Espigón del puerto',
      type: 'espigon',
      latitude: 43.36,
      longitude: -8.41,
      notes: 'Mejor al amanecer',
    })
  })

  it('cuenta los caracteres del nombre', async () => {
    const { user } = renderForm()
    await user.type(screen.getByLabelText('Nombre'), 'Roca')
    expect(screen.getByText('4/60')).toBeInTheDocument()
  })

  it('"Usar mi ubicación actual" rellena la ubicación con el GPS', async () => {
    const getCurrentPosition = vi.fn((success: PositionCallback) =>
      success({ coords: { latitude: 43.3181234, longitude: -1.9871266, accuracy: 12 } } as GeolocationPosition),
    )
    vi.stubGlobal('navigator', { ...navigator, geolocation: { getCurrentPosition } })

    const { user } = renderForm()
    await user.click(screen.getByRole('button', { name: 'Usar mi ubicación actual' }))
    expect(screen.getByLabelText('O pega la ubicación de Google Maps')).toHaveValue('43.31812, -1.98713')
    expect(screen.getByText(/Precisión aproximada: 12 m/)).toBeInTheDocument()
  })

  it('si no se da permiso de ubicación, lo explica', async () => {
    const getCurrentPosition = vi.fn((_success: PositionCallback, error: PositionErrorCallback) =>
      error({ code: 1, PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 } as GeolocationPositionError),
    )
    vi.stubGlobal('navigator', { ...navigator, geolocation: { getCurrentPosition } })

    const { user } = renderForm()
    await user.click(screen.getByRole('button', { name: 'Usar mi ubicación actual' }))
    expect(screen.getByRole('alert')).toHaveTextContent('No has dado permiso para usar tu ubicación')
  })

  it('al editar empieza con los datos de la zona y muestra el error del servidor', () => {
    renderForm({
      initialValues: { name: 'Roca', type: 'roca', location: '36.722, -2.193', notes: '' },
      serverError: 'No se ha podido conectar con el servidor',
    })
    expect(screen.getByLabelText('Nombre')).toHaveValue('Roca')
    expect(screen.getByLabelText('Tipo de sitio')).toHaveValue('roca')
    expect(screen.getByRole('alert')).toHaveTextContent('No se ha podido conectar con el servidor')
  })

  it('mientras se guarda, desactiva los botones', () => {
    renderForm({ submitting: true })
    expect(screen.getByRole('button', { name: 'Guardando…' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
  })
})
