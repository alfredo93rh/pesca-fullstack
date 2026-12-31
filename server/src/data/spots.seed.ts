import type { Spot } from '../types/spot.js'

// Datos de ejemplo que se cargan al arrancar el servidor.
// Mientras no haya base de datos (proyecto 6), las zonas viven en memoria.
const now = new Date().toISOString()

export const seedSpots: Spot[] = [
  {
    id: 'a1b2c3d4-0001-4000-8000-000000000001',
    name: 'Playa de la Concha',
    latitude: 43.318,
    longitude: -1.987,
    type: 'playa',
    waterType: 'mar',
    notes: 'Zona de ejemplo. Mejor con marea subiendo.',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'a1b2c3d4-0002-4000-8000-000000000002',
    name: 'Espigón de la Malvarrosa',
    latitude: 39.47,
    longitude: -0.322,
    type: 'espigon',
    waterType: 'mar',
    notes: 'Zona de ejemplo. En el Mediterráneo la marea apenas se nota.',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'a1b2c3d4-0003-4000-8000-000000000003',
    name: 'Rocas de Cabo de Gata',
    latitude: 36.722,
    longitude: -2.193,
    type: 'roca',
    waterType: 'mar',
    notes: 'Zona de ejemplo. Cuidado con el levante.',
    createdAt: now,
    updatedAt: now,
  },
]
