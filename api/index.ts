import { app } from '../server/src/app.js'

// Punto de entrada de la API en Vercel.
// Vercel convierte cada archivo de la carpeta api/ en una función (un pequeño servidor
// que se arranca cuando llega una petición). Aquí no se crea nada nuevo: se reutiliza
// la misma aplicación de Express que en local (server/src/app.ts). La diferencia es que
// en local la arranca server/src/index.ts con app.listen() y en Vercel la arranca Vercel.
//
// vercel.json redirige todas las peticiones /api/... a esta función, y Express
// decide qué ruta (routes/) responde, igual que en local.
export default app
