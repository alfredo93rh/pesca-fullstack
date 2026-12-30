import type { Request, Response } from 'express'
import { getSpotConditions } from '../services/conditions.service.js'
import * as spotsService from '../services/spots.service.js'

type IdParams = { id: string }

// GET /api/v1/spots/:id/conditions
export async function getBySpot(req: Request<IdParams>, res: Response) {
  const spot = await spotsService.getSpot(req.params.id) // 404 si no existe
  const conditions = await getSpotConditions(spot) // 400 o 502 si hay problemas con los datos
  res.status(200).json(conditions)
}
