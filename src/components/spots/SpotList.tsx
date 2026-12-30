import type { Spot } from '../../types'
import { SpotCard } from './SpotCard'

interface SpotListProps {
  spots: Spot[]
  emptyMessage?: string
}

// Lista de zonas. Usa SpotCard para cada una (composición de componentes).
export function SpotList({ spots, emptyMessage = 'No hay zonas todavía.' }: SpotListProps) {
  if (spots.length === 0) {
    return <p className="py-8 text-center text-slate-500 dark:text-slate-400">{emptyMessage}</p>
  }

  return (
    <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
      {spots.map((spot) => (
        <li key={spot.id}>
          <SpotCard spot={spot} />
        </li>
      ))}
    </ul>
  )
}
