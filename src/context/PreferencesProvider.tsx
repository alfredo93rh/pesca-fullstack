import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { DEFAULT_PREFERENCES, PreferencesContext } from './PreferencesContext'
import type { Preferences, Theme, WindUnit } from './PreferencesContext'

const STORAGE_KEY = 'pesca-fullstack:preferences'

// Lee las preferencias guardadas. Si no hay o están mal, usa las de por defecto.
// try/catch: localStorage puede fallar (modo privado de algunos navegadores, datos corruptos…)
function loadPreferences(): Preferences {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return DEFAULT_PREFERENCES
    const parsed = JSON.parse(saved) as Partial<Preferences>
    return {
      windUnit: parsed.windUnit === 'kn' ? 'kn' : 'kmh',
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    }
  } catch {
    return DEFAULT_PREFERENCES
  }
}

interface PreferencesProviderProps {
  children: ReactNode
}

// El Provider guarda el estado de las preferencias y lo comparte con todos los
// componentes que tenga dentro (en main.tsx envuelve toda la app).
export function PreferencesProvider({ children }: PreferencesProviderProps) {
  // Función en useState: loadPreferences() solo se ejecuta la primera vez, no en cada render
  const [preferences, setPreferences] = useState<Preferences>(loadPreferences)

  // Cada vez que cambian, se guardan en localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences))
    } catch {
      // Si no se puede guardar, la app sigue funcionando; solo se pierden al recargar
    }
  }, [preferences])

  // El tema oscuro de Tailwind se activa con la clase "dark" en la etiqueta <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', preferences.theme === 'dark')
  }, [preferences.theme])

  const setWindUnit = useCallback((windUnit: WindUnit) => {
    setPreferences((prev) => ({ ...prev, windUnit }))
  }, [])

  const setTheme = useCallback((theme: Theme) => {
    setPreferences((prev) => ({ ...prev, theme }))
  }, [])

  // useMemo: el objeto que se comparte solo cambia si cambian las preferencias.
  // Si fuera un objeto nuevo en cada render, todos los componentes que usan el
  // contexto se volverían a pintar sin necesidad.
  const value = useMemo(
    () => ({ ...preferences, setWindUnit, setTheme }),
    [preferences, setWindUnit, setTheme],
  )

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}
