import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Configuración de los tests (ver docs/testing.md, apartado 13).
// Hay dos "proyectos" de tests, porque frontend y backend se ejecutan en sitios distintos:
// - web: componentes, hooks y utilidades de React. Usan jsdom, un navegador simulado
//   dentro de Node, para poder pintar componentes sin abrir Chrome.
// - api: el servidor Express y sus servicios. Se ejecutan en Node, como en Vercel.
// Se lanzan con "npm test" (una vez) o "npm run test:watch" (se repiten al guardar).
export default defineConfig({
  test: {
    projects: [
      {
        plugins: [react()],
        test: {
          name: 'web',
          environment: 'jsdom',
          include: ['src/**/*.test.{ts,tsx}'],
          setupFiles: ['./src/test/setup.ts'],
        },
      },
      {
        test: {
          name: 'api',
          environment: 'node',
          include: ['server/**/*.test.ts'],
        },
      },
    ],
  },
})
