import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api, ApiClientError } from '../api/client'
import type { Spot } from '../types'

// Página de inicio: lista de mis zonas de pesca.
// Provisional: la carga de datos pasará al custom hook useSpots() y la lista
// se hará con los componentes reutilizables (SpotList, SpotCard, Loader, ErrorMessage).
export function HomePage() {
  const [spots, setSpots] = useState<Spot[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .getSpots()
      .then(setSpots)
      .catch((err: unknown) => {
        setError(err instanceof ApiClientError ? err.message : 'Error desconocido')
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <section>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-sky-800">Mis zonas</h1>
        <Link
          to="/spots/new"
          className="rounded-xl bg-sky-600 px-4 py-2 font-semibold text-white hover:bg-sky-700"
        >
          Nueva zona
        </Link>
      </div>

      {loading && <p className="mt-6 text-slate-500">Cargando zonas…</p>}
      {error && <p className="mt-6 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}

      {!loading && !error && (
        <ul className="mt-6 space-y-3">
          {spots.map((spot) => (
            <li key={spot.id}>
              {/* Cada zona enlaza a su página de detalle: /spots/<id> */}
              <Link
                to={`/spots/${spot.id}`}
                className="block rounded-xl bg-white p-4 shadow-sm hover:shadow-md transition"
              >
                <p className="font-semibold">{spot.name}</p>
                <p className="text-sm text-slate-500">{spot.type}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
