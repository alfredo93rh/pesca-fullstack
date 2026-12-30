import { randomUUID } from 'node:crypto'
import { seedSpots } from '../data/spots.seed.js'
import type { CreateSpotInput, Spot, UpdateSpotInput } from '../types/spot.js'

// Contrato del repositorio de zonas: qué operaciones existen, sin decir cómo se hacen.
// Todas devuelven promesas (async) para que en el proyecto 6 se pueda cambiar
// esta implementación en memoria por una con PostgreSQL sin tocar el resto del código.
export interface SpotsRepository {
  findAll(): Promise<Spot[]>
  findById(id: string): Promise<Spot | undefined>
  create(input: CreateSpotInput): Promise<Spot>
  update(id: string, input: UpdateSpotInput): Promise<Spot | undefined>
  remove(id: string): Promise<boolean>
}

// Implementación en memoria: los datos se guardan en un array.
// TODO (Proyecto 6): crear una implementación con PostgreSQL en Neon.
function createInMemorySpotsRepository(initialData: Spot[]): SpotsRepository {
  // Copia de los datos de ejemplo, para no modificar el array original
  let spots: Spot[] = initialData.map((spot) => ({ ...spot }))

  return {
    async findAll() {
      return spots
    },

    async findById(id) {
      return spots.find((spot) => spot.id === id)
    },

    async create(input) {
      const now = new Date().toISOString()
      const spot: Spot = {
        id: randomUUID(),
        ...input,
        waterType: 'mar',
        createdAt: now,
        updatedAt: now,
      }
      spots.push(spot)
      return spot
    },

    async update(id, input) {
      const index = spots.findIndex((spot) => spot.id === id)
      if (index === -1) return undefined

      const updated: Spot = {
        ...spots[index],
        ...input,
        updatedAt: new Date().toISOString(),
      }
      spots[index] = updated
      return updated
    },

    async remove(id) {
      const lengthBefore = spots.length
      spots = spots.filter((spot) => spot.id !== id)
      return spots.length < lengthBefore
    },
  }
}

export const spotsRepository: SpotsRepository = createInMemorySpotsRepository(seedSpots)
