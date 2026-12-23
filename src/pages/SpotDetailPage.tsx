import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api, ApiClientError } from '../api/client'
import type { Spot } from '../types'

// Página de detalle de una zona: /spots/:id
// useParams() lee el ":id" de la URL. Por ejemplo, en /spots/abc123 devuelve { id: 'abc123' }.
// Provisional: las condiciones, la previsión por horas y el índice de pesca se añadirán
// en la tarjeta "Detalle de zona".
export function SpotDetailPage() {
  const { id = '' } = useParams()
  const [spot, setSpot] = useState<Spot | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .getSpot(id)
      .then(setSpot)
      .catch((err: unknown) => {
        setError(err instanceof ApiClientError ? err.message : 'Error desconocido')
      })
  }, [id])

  if (error) {
    return (
      <section>
        <p className="rounded-lg bg-red-50 p-3 text-red-700">{error}</p>
        <Link to="/" className="mt-4 inline-block text-sky-700 underline">
          Volver a mis zonas
        </Link>
      </section>
    )
  }

  if (!spot) return <p className="text-slate-500">Cargando zona…</p>

  return (
    <section>
      <Link to="/" className="text-sm text-sky-700">
        ← Mis zonas
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-sky-800">{spot.name}</h1>
      <p className="text-slate-500">
        {spot.type} · {spot.latitude}, {spot.longitude}
      </p>

      <div className="mt-6 rounded-xl bg-white p-4 text-slate-500 shadow-sm">
        Aquí irán las condiciones actuales, la previsión por horas y el índice de pesca.
      </div>

      <Link
        to={`/spots/${spot.id}/edit`}
        className="mt-6 inline-block rounded-xl border border-sky-600 px-4 py-2 font-semibold text-sky-700 hover:bg-sky-50"
      >
        Editar zona
      </Link>
    </section>
  )
}
