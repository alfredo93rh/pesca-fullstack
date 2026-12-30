import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { buttonClasses } from '../components/ui/buttonStyles'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { inputClasses } from '../components/ui/FormField'
import { Loader } from '../components/ui/Loader'
import { SpotList } from '../components/spots/SpotList'
import { useSpots } from '../hooks/useSpots'

// Página de inicio: lista de mis zonas de pesca, con buscador
export function HomePage() {
  const { spots, loading, error, retry } = useSpots()
  const [search, setSearch] = useState('')

  // useMemo: la lista filtrada y ordenada solo se recalcula cuando cambian
  // las zonas o el texto de búsqueda, no en cada render.
  const visibleSpots = useMemo(() => {
    const text = search.trim().toLowerCase()
    return spots
      .filter((spot) => spot.name.toLowerCase().includes(text))
      .sort((a, b) => a.name.localeCompare(b.name, 'es'))
  }, [spots, search])

  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-sky-800 dark:text-sky-300">Mis zonas</h1>
        <Link to="/spots/new" className={buttonClasses('primary')}>
          Nueva zona
        </Link>
      </div>

      {loading && <Loader message="Cargando zonas…" />}
      {error && (
        <div className="mt-6">
          <ErrorMessage message={error} onRetry={retry} />
        </div>
      )}

      {!loading && !error && (
        <>
          {spots.length > 0 && (
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar zona…"
              aria-label="Buscar zona por nombre"
              className={`${inputClasses} mt-6 lg:max-w-xl`}
            />
          )}
          <div className="mt-4">
            <SpotList
              spots={visibleSpots}
              emptyMessage={
                spots.length === 0
                  ? 'Todavía no tienes zonas. Pulsa "Nueva zona" para añadir la primera.'
                  : 'Ninguna zona coincide con la búsqueda.'
              }
            />
          </div>
        </>
      )}
    </section>
  )
}
