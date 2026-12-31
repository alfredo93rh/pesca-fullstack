import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, useLocation } from 'react-router'
import { describe, expect, it } from 'vitest'
import { useSpotFilters } from './useSpotFilters'

// El hook necesita un router: se usa MemoryRouter empezando en la dirección que se quiera.
// useLocation permite leer la dirección después de cada cambio.
function setup(route = '/') {
  const wrapper = ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
  return renderHook(() => ({ filters: useSpotFilters(), location: useLocation() }), { wrapper })
}

describe('useSpotFilters', () => {
  it('sin parámetros: sin búsqueda, todos los tipos, por nombre y en lista', () => {
    const { result } = setup()
    expect(result.current.filters.filters).toEqual({ search: '', type: null, sort: 'nombre' })
    expect(result.current.filters.view).toBe('lista')
    expect(result.current.filters.hasFilters).toBe(false)
  })

  it('lee los filtros de la dirección', () => {
    const { result } = setup('/?q=concha&tipo=playa&orden=recientes&vista=mapa')
    expect(result.current.filters.filters).toEqual({ search: 'concha', type: 'playa', sort: 'recientes' })
    expect(result.current.filters.view).toBe('mapa')
    expect(result.current.filters.hasFilters).toBe(true)
  })

  it('ignora los valores que no conoce', () => {
    const { result } = setup('/?tipo=rio&orden=precio&vista=satelite')
    expect(result.current.filters.filters).toEqual({ search: '', type: null, sort: 'nombre' })
    expect(result.current.filters.view).toBe('lista')
  })

  it('cada cambio se guarda en la dirección, y los valores por defecto la dejan limpia', () => {
    const { result } = setup()
    act(() => result.current.filters.setType('roca'))
    act(() => result.current.filters.setSort('cerca'))
    act(() => result.current.filters.setSearch('gata'))
    act(() => result.current.filters.setView('mapa'))
    expect(result.current.location.search).toBe('?tipo=roca&orden=cerca&q=gata&vista=mapa')

    act(() => result.current.filters.setSort('nombre'))
    act(() => result.current.filters.setType(null))
    act(() => result.current.filters.setSearch(''))
    expect(result.current.location.search).toBe('?vista=mapa')
  })

  it('dos cambios seguidos, antes de que se pinte el primero, no se pisan', () => {
    const { result } = setup('/?tipo=roca')
    act(() => {
      // Los dos en el mismo "act": el segundo se hace antes de que React pinte el primero
      result.current.filters.setType(null)
      result.current.filters.setSort('cerca')
    })
    expect(result.current.location.search).toBe('?orden=cerca')
  })

  it('"Quitar filtros" deja la vista elegida', () => {
    const { result } = setup('/?q=concha&tipo=playa&orden=recientes&vista=mapa')
    act(() => result.current.filters.clearFilters())
    expect(result.current.location.search).toBe('?vista=mapa')
    expect(result.current.filters.hasFilters).toBe(false)
  })
})
