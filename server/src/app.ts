import express from 'express'
import { healthRouter } from './routes/health.routes'

// Crea y configura la aplicación de Express.
// Está separada de index.ts para poder reutilizarla al desplegar en Vercel.
export const app = express()

// Permite leer el cuerpo de las peticiones en formato JSON (req.body)
app.use(express.json())

// Rutas de la API, todas bajo /api/v1
app.use('/api/v1/health', healthRouter)
