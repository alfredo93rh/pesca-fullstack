import { describe, expect, it } from 'vitest'
import { makeSpot } from '../test/render'
import { filterAndSortSpots, normalizeText } from './spotFilters'

const spots = [
  makeSpot({ id: 'concha', name: 'Playa de la Concha', type: 'playa', latitude: 43.318, longitude: -1.987, createdAt: '2026-12-01T10:00:00.000Z' }),
  makeSpot({ id: 'malvarrosa', name: 'Espigón de la Malvarrosa', type: 'espigon', latitude: 39.47, longitude: -0.322, createdAt: '2026-12-20T10:00:00.000Z' }),
  makeSpot({ id: 'gata', name: 'Rocas de Cabo de Gata', type: 'roca', latitude: 36.722, longitude: -2.193, createdAt: '2026-12-10T10:00:00.000Z' }),
  makeSpot({ id: 'zarautz', name: 'Playa de Zarautz', type: 'playa', latitude: 43.284, longitude: -2.17, createdAt: '2026-12-15T10:00:00.000Z' }),
]

const ids = (result: ReturnType<typeof filterAndSortSpots>) => result.map((item) => item.spot.id)
const none = { search: '', type: null, sort: 'nombre' as const }

describe('filterAndSortSpots', () => {
  it('sin filtros devuelve todas ordenadas por nombre', () => {
    expect(ids(filterAndSortSpots(spots, none))).toEqual(['malvarrosa', 'concha', 'zarautz', 'gata'])
  })

  it('el buscador no distingue mayúsculas ni tildes', () => {
    expect(ids(filterAndSortSpots(spots, { ...none, search: 'ESPIGON' }))).toEqual(['malvarrosa'])
    expect(ids(filterAndSortSpots(spots, { ...none, search: '  playa ' }))).toEqual(['concha', 'zarautz'])
  })

  it('filtra por tipo de sitio, y se puede combinar con el buscador', () => {
    expect(ids(filterAndSortSpots(spots, { ...none, type: 'playa' }))).toEqual(['concha', 'zarautz'])
    expect(ids(filterAndSortSpots(spots, { ...none, type: 'playa', search: 'zarautz' }))).toEqual(['zarautz'])
    expect(ids(filterAndSortSpots(spots, { ...none, type: 'roca', search: 'concha' }))).toEqual([])
  })

  it('ordena por las más recientes primero', () => {
    expect(ids(filterAndSortSpots(spots, { ...none, sort: 'recientes' }))).toEqual(['malvarrosa', 'zarautz', 'gata', 'concha'])
  })

  it('ordena por cercanía y calcula la distancia de cada una', () => {
    const bilbao = { latitude: 43.263, longitude: -2.935 }
    const result = filterAndSortSpots(spots, { ...none, sort: 'cerca' }, bilbao)
    expect(ids(result)).toEqual(['zarautz', 'concha', 'malvarrosa', 'gata']) // 62, 77, 475 y 730 km
    expect(result[0].distanceKm).toBeCloseTo(62, 0)
  })

  it('"más cerca" sin la ubicación del usuario ordena por nombre y no da distancias', () => {
    const result = filterAndSortSpots(spots, { ...none, sort: 'cerca' }, null)
    expect(ids(result)).toEqual(['malvarrosa', 'concha', 'zarautz', 'gata'])
    expect(result.every((item) => item.distanceKm === null)).toBe(true)
  })
})

describe('normalizeText', () => {
  it('quita tildes, mayúsculas y espacios de los lados', () => {
    expect(normalizeText('  Espigón de Ñora ')).toBe('espigon de nora')
  })
})
