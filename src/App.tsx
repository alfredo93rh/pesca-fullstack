import { useEffect, useState } from 'react'
import { api, ApiClientError } from './api/client'
import type { Spot } from './types'

// Pantalla de prueba temporal: comprueba que el cliente de API funciona
// mostrando las zonas que devuelve el backend, con sus tres estados de red.
// Se sustituirá por las páginas reales cuando configuremos React Router.
function App() {
  const [spots, setSpots] = useState<Spot[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .getSpots()
      .then((data) => setSpots(data))
      .catch((err: unknown) => {
        setError(err instanceof ApiClientError ? err.message : 'Error desconocido')
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <main className="min-h-screen bg-sky-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6">
        <h1 className="text-2xl font-bold text-sky-800 text-center">pesca-fullstack</h1>
        <p className="mt-1 text-sm text-slate-500 text-center">Prueba del cliente de API</p>

        {/* Estado 1: cargando */}
        {loading && <p className="mt-6 text-center text-slate-500">Cargando zonas…</p>}

        {/* Estado 2: error */}
        {error && <p className="mt-6 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}

        {/* Estado 3: datos */}
        {!loading && !error && (
          <ul className="mt-6 space-y-2">
            {spots.map((spot) => (
              <li key={spot.id} className="rounded-lg border border-slate-200 p-3">
                <p className="font-semibold text-slate-800">{spot.name}</p>
                <p className="text-sm text-slate-500">
                  {spot.type} · {spot.latitude}, {spot.longitude}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}

export default App
