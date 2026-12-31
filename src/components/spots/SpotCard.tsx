import { Link } from 'react-router'
import type { Spot } from '../../types'
import { formatDistance } from '../../utils/geo'
import { SPOT_TYPE_LABELS } from '../../utils/labels'

interface SpotCardProps {
  spot: Spot
  distanceKm?: number | null // Distancia hasta el usuario, si se conoce su ubicación
}

// Tarjeta de una zona en la lista. Toda la tarjeta enlaza al detalle de la zona.
export function SpotCard({ spot, distanceKm = null }: SpotCardProps) {
  return (
    <Link
      to={`/spots/${spot.id}`}
      className="block h-full rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm transition hover:shadow-md motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-[0.99]"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-slate-800 dark:text-slate-100">{spot.name}</h3>
        <span className="shrink-0 rounded-full bg-sky-100 dark:bg-sky-900 px-2 py-0.5 text-xs font-medium text-sky-800 dark:text-sky-300">
          {SPOT_TYPE_LABELS[spot.type]}
        </span>
      </div>
      {spot.notes && <p className="mt-1 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">{spot.notes}</p>}
      {distanceKm !== null && (
        <p className="mt-2 text-sm font-medium text-sky-700 dark:text-sky-300">{formatDistance(distanceKm)}</p>
      )}
    </Link>
  )
}
