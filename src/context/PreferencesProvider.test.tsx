import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { usePreferences } from '../hooks/usePreferences'
import { PreferencesProvider } from './PreferencesProvider'

const STORAGE_KEY = 'pesca-fullstack:preferences'

// Componente de prueba que lee y cambia las preferencias del Context
function Probe() {
  const { windUnit, theme, setWindUnit, setTheme } = usePreferences()
  return (
    <div>
      <p>Unidad: {windUnit}</p>
      <p>Tema: {theme}</p>
      <button onClick={() => setWindUnit('kn')}>Nudos</button>
      <button onClick={() => setTheme('dark')}>Oscuro</button>
    </div>
  )
}

describe('PreferencesProvider', () => {
  it('empieza con km/h y tema claro', () => {
    render(<PreferencesProvider><Probe /></PreferencesProvider>)
    expect(screen.getByText('Unidad: kmh')).toBeInTheDocument()
    expect(screen.getByText('Tema: light')).toBeInTheDocument()
  })

  it('comparte los cambios, los guarda en localStorage y activa el tema oscuro en <html>', async () => {
    const user = userEvent.setup()
    render(<PreferencesProvider><Probe /></PreferencesProvider>)

    await user.click(screen.getByRole('button', { name: 'Nudos' }))
    await user.click(screen.getByRole('button', { name: 'Oscuro' }))

    expect(screen.getByText('Unidad: kn')).toBeInTheDocument()
    expect(document.documentElement).toHaveClass('dark')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual({ windUnit: 'kn', theme: 'dark' })
  })

  it('recupera las preferencias guardadas al volver a abrir la app', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ windUnit: 'kn', theme: 'dark' }))
    render(<PreferencesProvider><Probe /></PreferencesProvider>)
    expect(screen.getByText('Unidad: kn')).toBeInTheDocument()
    expect(screen.getByText('Tema: dark')).toBeInTheDocument()
  })

  it('si lo guardado está roto o tiene valores raros, usa los de por defecto', () => {
    localStorage.setItem(STORAGE_KEY, '{esto no es json')
    const { unmount } = render(<PreferencesProvider><Probe /></PreferencesProvider>)
    expect(screen.getByText('Unidad: kmh')).toBeInTheDocument()
    unmount()

    localStorage.setItem(STORAGE_KEY, JSON.stringify({ windUnit: 'mph', theme: 'rosa' }))
    render(<PreferencesProvider><Probe /></PreferencesProvider>)
    expect(screen.getByText('Unidad: kmh')).toBeInTheDocument()
    expect(screen.getByText('Tema: light')).toBeInTheDocument()
  })

  it('usePreferences fuera del Provider avisa con un error claro', () => {
    // React escribe el error en la consola: se silencia para que no ensucie la salida
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<Probe />)).toThrow('usePreferences() debe usarse dentro de <PreferencesProvider>')
    spy.mockRestore()
  })
})
