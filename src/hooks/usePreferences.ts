import { useContext } from 'react'
import { PreferencesContext } from '../context/PreferencesContext'

// Custom hook para leer las preferencias desde cualquier componente:
//   const { windUnit, setWindUnit } = usePreferences()
export function usePreferences() {
  const context = useContext(PreferencesContext)
  if (!context) {
    throw new Error('usePreferences() debe usarse dentro de <PreferencesProvider>')
  }
  return context
}
