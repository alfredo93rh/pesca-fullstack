import { createContext } from 'react'

// Preferencias del usuario. Solo viven en el navegador (localStorage):
// no son datos de la API, así que no se guardan en el servidor.
export type WindUnit = 'kmh' | 'kn' // km/h o nudos
export type Theme = 'light' | 'dark'

export interface Preferences {
  windUnit: WindUnit
  theme: Theme
}

// Lo que ofrece el contexto: las preferencias y las funciones para cambiarlas
export interface PreferencesContextValue extends Preferences {
  setWindUnit: (unit: WindUnit) => void
  setTheme: (theme: Theme) => void
}

export const DEFAULT_PREFERENCES: Preferences = {
  windUnit: 'kmh',
  theme: 'light',
}

// createContext crea el "canal" por el que se comparten las preferencias.
// Empieza en null: si un componente lo usa fuera del Provider, usePreferences() avisa del error.
export const PreferencesContext = createContext<PreferencesContextValue | null>(null)
