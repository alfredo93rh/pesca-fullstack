import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { makeSpot, renderWithProviders } from '../../test/render'
import { SpotCard } from './SpotCard'
import { SpotList } from './SpotList'

describe('SpotCard', () => {
  it('muestra el nombre, el tipo y las notas, y enlaza al detalle', () => {
    renderWithProviders(<SpotCard spot={makeSpot({ notes: 'Mejor con marea subiendo' })} />)
    expect(screen.getByRole('heading', { name: 'Playa de la Concha' })).toBeInTheDocument()
    expect(screen.getByText('Playa')).toBeInTheDocument()
    expect(screen.getByText('Mejor con marea subiendo')).toBeInTheDocument()
    expect(screen.getByRole('link')).toHaveAttribute('href', '/spots/spot-1')
  })

  it('muestra como texto el código que alguien escriba en el nombre (XSS)', () => {
    // React escapa el texto: el navegador lo pinta tal cual y no crea ninguna etiqueta
    const attack = '<img src=x onerror="alert(1)">'
    const { container } = renderWithProviders(<SpotCard spot={makeSpot({ name: attack, notes: '<script>alert(2)</script>' })} />)
    expect(screen.getByRole('heading', { name: attack })).toBeInTheDocument()
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('script')).toBeNull()
  })
})

describe('SpotCard con distancia', () => {
  it('muestra la distancia si se conoce la ubicación del usuario', () => {
    renderWithProviders(<SpotCard spot={makeSpot()} distanceKm={3.24} />)
    expect(screen.getByText('a 3,2 km')).toBeInTheDocument()
  })

  it('sin distancia no muestra nada', () => {
    renderWithProviders(<SpotCard spot={makeSpot()} />)
    expect(screen.queryByText(/ km$/)).not.toBeInTheDocument()
  })
})

describe('SpotList', () => {
  it('pinta una tarjeta por zona', () => {
    const spots = [makeSpot(), makeSpot({ id: 'spot-2', name: 'Espigón del puerto', type: 'espigon' })]
    renderWithProviders(<SpotList spots={spots} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  it('sin zonas muestra el mensaje que se le pasa', () => {
    renderWithProviders(<SpotList spots={[]} emptyMessage="Todavía no tienes zonas." />)
    expect(screen.getByText('Todavía no tienes zonas.')).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })
})
