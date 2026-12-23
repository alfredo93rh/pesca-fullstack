import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // react(): permite usar React (JSX) y recargar al guardar
  // tailwindcss(): procesa las clases de Tailwind y genera el CSS
  plugins: [react(), tailwindcss()],
  server: {
    // En desarrollo, las peticiones a /api se reenvían al servidor Express.
    // Así el frontend llama a "/api/v1/..." igual que en producción.
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
