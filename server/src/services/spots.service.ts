import { spotsRepository } from '../repositories/spots.repository.js'
import type { CreateSpotInput, Spot, UpdateSpotInput } from '../types/spot.js'
import { notFound } from '../utils/HttpError.js'

// Lógica de negocio de las zonas de pesca.
// El service no sabe nada de HTTP (req, res): solo trabaja con datos
// y le pide al repositorio que los lea o los guarde.

export async function listSpots(): Promise<Spot[]> {
  return spotsRepository.findAll()
}

export async function getSpot(id: string): Promise<Spot> {
  const spot = await spotsRepository.findById(id)
  if (!spot) throw notFound(`No existe ninguna zona con id ${id}`)
  return spot
}

export async function createSpot(input: CreateSpotInput): Promise<Spot> {
  return spotsRepository.create(input)
}

export async function updateSpot(id: string, input: UpdateSpotInput): Promise<Spot> {
  const spot = await spotsRepository.update(id, input)
  if (!spot) throw notFound(`No existe ninguna zona con id ${id}`)
  return spot
}

export async function deleteSpot(id: string): Promise<void> {
  const deleted = await spotsRepository.remove(id)
  if (!deleted) throw notFound(`No existe ninguna zona con id ${id}`)
}
