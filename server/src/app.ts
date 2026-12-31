import express from 'express'
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js'
import { docsRouter, openApiRouter } from './routes/docs.routes.js'
import { healthRouter } from './routes/health.routes.js'
import { spotsRouter } from './routes/spots.routes.js'

// Crea y configura la aplicación de Express.
// Está separada de index.ts para poder reutilizarla al desplegar en Vercel.
export const app = express()

// No anunciar qué servidor usamos. Express añade por defecto la cabecera
// "X-Powered-By: Express" a todas las respuestas; quitarla no hace la API más segura
// por sí sola, pero evita dar pistas gratis a quien busque fallos conocidos de Express
// (ver docs/api.md, apartado "Cabeceras de seguridad").
app.disable('x-powered-by')

// Permite leer el cuerpo de las peticiones en formato JSON (req.body)
app.use(express.json())

// Rutas de la API, todas bajo /api/v1
app.use('/api/v1/health', healthRouter)
app.use('/api/v1/spots', spotsRouter)

// Documentación de la API: la especificación OpenAPI y la página interactiva (Swagger UI)
app.use('/api/v1/openapi.json', openApiRouter)
app.use('/api/docs', docsRouter)

// Rutas de la API que no existen → 404
app.use('/api', notFoundHandler)

// Middleware de errores: siempre el último
app.use(errorHandler)
