import { Router } from 'express'
import type { Request, Response } from 'express'

// Ruta de prueba para comprobar que la API está funcionando.
// GET /api/v1/health → 200 { status: 'ok', timestamp: '...' }
export const healthRouter = Router()

healthRouter.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  })
})
