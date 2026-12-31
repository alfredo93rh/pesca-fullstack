// Se ejecuta antes de cada archivo de tests del frontend (ver vitest.config.ts)
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// jest-dom añade comprobaciones pensadas para la interfaz, por ejemplo:
//   expect(boton).toBeDisabled()   expect(texto).toBeInTheDocument()

// Después de cada test se quita lo que se ha pintado, se borra el localStorage
// y se deshacen los mocks, para que un test no afecte al siguiente
afterEach(() => {
  cleanup()
  localStorage.clear()
  document.documentElement.className = ''
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})
