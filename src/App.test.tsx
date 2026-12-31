import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'
import { jsonResponse, makeSpot, mockApi, renderWithProviders } from './test/render'

// Rutas de la aplicación: cada dirección muestra su página, también las que
// se cargan aparte (lazy loading), y cualquier otra muestra la página 404

describe('App (rutas)', () => {
  it('/ muestra Mis zonas', async () => {
    mockApi({ 'GET /api/v1/spots': jsonResponse([]) })
    renderWithProviders(<App />, { route: '/' })
    expect(await screen.findByRole('heading', { level: 1, name: 'Mis zonas' })).toBeInTheDocument()
  })

  it('/settings carga la página de Ajustes (lazy) dentro del Layout', async () => {
    renderWithProviders(<App />, { route: '/settings' })
    expect(await screen.findByRole('heading', { level: 1, name: 'Ajustes' })).toBeInTheDocument()
    // La cabecera y la navegación del Layout siguen ahí
    expect(screen.getAllByRole('navigation', { name: 'Navegación principal' })).toHaveLength(2)
  })

  it('/spots/new carga el formulario de nueva zona', async () => {
    renderWithProviders(<App />, { route: '/spots/new' })
    expect(await screen.findByRole('heading', { level: 1, name: 'Nueva zona' })).toBeInTheDocument()
  })

  it('/spots/:id/edit carga la zona y rellena el formulario', async () => {
    mockApi({ 'GET /api/v1/spots/spot-1': jsonResponse(makeSpot()) })
    renderWithProviders(<App />, { route: '/spots/spot-1/edit' })
    expect(await screen.findByRole('heading', { level: 1, name: 'Editar zona' })).toBeInTheDocument()
    expect(screen.getByLabelText('Nombre')).toHaveValue('Playa de la Concha')
  })

  it('una dirección que no existe muestra la página 404 con la ruta pedida', async () => {
    renderWithProviders(<App />, { route: '/esto/no/existe' })
    expect(await screen.findByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument()
    expect(screen.getByText('/esto/no/existe')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Volver a mis zonas' })).toHaveAttribute('href', '/')
  })
})
