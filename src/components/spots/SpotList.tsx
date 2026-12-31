import type { Spot } from '../../types'
import { SpotCard } from './SpotCard'

interface SpotListProps {
  spots: Spot[]
  distances?: Record<string, number> // Distancia hasta el usuario de cada zona (por id), si se conoce
  emptyMessage?: string
}

// Retraso de la animación de cada tarjeta: aparecen una detrás de otra (efecto "cascada").
// Con un tope, para que con muchas zonas las últimas no tarden en verse.
const STAGGER_MS = 50
const MAX_DELAY_MS = 300

// Lista de zonas. Usa SpotCard para cada una (composición de componentes).
export function SpotList({ spots, distances, emptyMessage = 'No hay zonas todavía.' }: SpotListProps) {
  if (spots.length === 0) {
    return <p className="py-8 text-center text-slate-500 dark:text-slate-400">{emptyMessage}</p>
  }

  return (
    <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
      {spots.map((spot, index) => (
        <li
          key={spot.id}
          className="motion-safe:animate-fade-up"
          style={{ animationDelay: `${Math.min(index * STAGGER_MS, MAX_DELAY_MS)}ms` }}
        >
          <SpotCard spot={spot} distanceKm={distances?.[spot.id] ?? null} />
        </li>
      ))}
    </ul>
  )
}
