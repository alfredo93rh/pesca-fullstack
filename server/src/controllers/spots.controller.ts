import type { Request, Response } from 'express'
import * as spotsService from '../services/spots.service.js'
import { validateCreateSpot, validateUpdateSpot } from '../validators/spot.validator.js'

// Los controladores reciben la petición HTTP, validan los datos de entrada,
// llaman al service y responden con el código HTTP adecuado.
// Si algo falla, el error se lanza y lo recoge el middleware de errores
// (Express 5 lo hace automáticamente también con funciones async).

type IdParams = { id: string }

// GET /api/v1/spots
export async function getAll(_req: Request, res: Response) {
  const spots = await spotsService.listSpots()
  res.status(200).json(spots)
}

// GET /api/v1/spots/:id
export async function getById(req: Request<IdParams>, res: Response) {
  const spot = await spotsService.getSpot(req.params.id)
  res.status(200).json(spot)
}

// POST /api/v1/spots
export async function create(req: Request, res: Response) {
  const input = validateCreateSpot(req.body)
  const spot = await spotsService.createSpot(input)
  res.status(201).json(spot)
}

// PATCH /api/v1/spots/:id
export async function update(req: Request<IdParams>, res: Response) {
  const input = validateUpdateSpot(req.body)
  const spot = await spotsService.updateSpot(req.params.id, input)
  res.status(200).json(spot)
}

// DELETE /api/v1/spots/:id
export async function remove(req: Request<IdParams>, res: Response) {
  await spotsService.deleteSpot(req.params.id)
  res.status(204).end()
}
