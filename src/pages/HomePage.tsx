import { useMemo } from 'react'
import { Link } from 'react-router'
import { SpotsMap } from '../components/map'
import { MapSuspense } from '../components/map/MapSuspense'
import { SpotList } from '../components/spots/SpotList'
import { buttonClasses } from '../components/ui/buttonStyles'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { inputClasses } from '../components/ui/FormField'
import { Loader } from '../components/ui/Loader'
import { useGeolocation } from '../hooks/useGeolocation'
import { useSpotFilters } from '../hooks/useSpotFilters'
import type { SpotView } from '../hooks/useSpotFilters'
import { useSpots } from '../hooks/useSpots'
import type { SpotType } from '../types'
import { SPOT_TYPE_LABELS } from '../utils/labels'
import { SORT_LABELS, SORT_OPTIONS, filterAndSortSpots } from '../utils/spotFilters'
import type { SpotSort } from '../utils/spotFilters'

// Botón de un grupo en el que solo puede haber uno elegido (tipo de sitio, lista o mapa).
// aria-pressed dice a los lectores de pantalla cuál está elegido.
interface ToggleButtonProps {
  pressed: boolean
  onClick: () => void
  children: string
  grow?: boolean // En el móvil, los botones se reparten todo el ancho
}

function ToggleButton({ pressed, onClick, children, grow = false }: ToggleButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`min-h-11 cursor-pointer rounded-lg px-4 font-medium transition ${grow ? 'flex-1 sm:flex-none' : ''} ${
        pressed ? 'bg-sky-600 text-white' : 'text-slate-600 hover:bg-sky-100 dark:text-slate-300 dark:hover:bg-slate-700'
      }`}
    >
      {children}
    </button>
  )
}

const groupClasses = 'flex shrink-0 gap-1 rounded-xl border border-slate-300 p-1 dark:border-slate-600'

const TYPE_OPTIONS = Object.entries(SPOT_TYPE_LABELS) as [SpotType, string][]

// "3 zonas", "1 zona" o "2 de 5 zonas" si hay filtros
function countLabel(visible: number, total: number): string {
  const word = (n: number) => (n === 1 ? 'zona' : 'zonas')
  return visible === total ? `${total} ${word(total)}` : `${visible} de ${total} ${word(total)}`
}

// Página de inicio: mis zonas de pesca, con buscador, filtro por tipo, orden y vista de mapa.
// Los filtros se guardan en la URL (useSpotFilters), así se recuperan al volver atrás.
export function HomePage() {
  const { spots, loading, error, retry } = useSpots()
  const { filters, view, hasFilters, setSearch, setType, setSort, setView, clearFilters } = useSpotFilters()
  const geolocation = useGeolocation()

  // Ordenar por cercanía necesita la ubicación: se pide al elegir esa opción
  // (el navegador pregunta si se da permiso), no al abrir la página
  function handleSortChange(sort: SpotSort) {
    setSort(sort)
    if (sort === 'cerca' && !geolocation.position) void geolocation.requestPosition()
  }

  const origin = geolocation.position

  // useMemo: la lista filtrada y ordenada solo se recalcula cuando cambian
  // las zonas, los filtros o la ubicación, no en cada render
  const visible = useMemo(() => filterAndSortSpots(spots, filters, origin), [spots, filters, origin])
  const visibleSpots = useMemo(() => visible.map((item) => item.spot), [visible])
  const distances = useMemo(
    () =>
      Object.fromEntries(
        visible.filter((item) => item.distanceKm !== null).map((item) => [item.spot.id, item.distanceKm as number]),
      ),
    [visible],
  )

  const needsLocation = filters.sort === 'cerca' && !origin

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
            <div className="mt-6 space-y-3">
              {/* Buscador, orden y vista */}
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                <input
                  type="search"
                  value={filters.search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar zona…"
                  aria-label="Buscar zona por nombre"
                  className={`${inputClasses} lg:max-w-md`}
                />
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                    <span className="shrink-0">Ordenar por</span>
                    <select
                      value={filters.sort}
                      onChange={(event) => handleSortChange(event.target.value as SpotSort)}
                      className={`${inputClasses} sm:w-auto sm:min-w-56`}
                    >
                      {SORT_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {SORT_LABELS[option]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className={groupClasses} role="group" aria-label="Vista">
                    {(['lista', 'mapa'] as SpotView[]).map((option) => (
                      <ToggleButton key={option} pressed={view === option} onClick={() => setView(option)} grow>
                        {option === 'lista' ? 'Lista' : 'Mapa'}
                      </ToggleButton>
                    ))}
                  </div>
                </div>
              </div>

              {/* Filtro por tipo de sitio. En el móvil se desliza en horizontal si no cabe */}
              <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
                <div className={`${groupClasses} w-max`} role="group" aria-label="Tipo de sitio">
                  <ToggleButton pressed={filters.type === null} onClick={() => setType(null)}>
                    Todos
                  </ToggleButton>
                  {TYPE_OPTIONS.map(([value, label]) => (
                    <ToggleButton key={value} pressed={filters.type === value} onClick={() => setType(value)}>
                      {label}
                    </ToggleButton>
                  ))}
                </div>
              </div>

              {/* Avisos de la ubicación al ordenar por cercanía */}
              {needsLocation && (
                <div className="text-sm text-slate-600 dark:text-slate-300" role="status">
                  {geolocation.loading ? (
                    'Buscando tu ubicación para ordenar las zonas…'
                  ) : geolocation.error ? (
                    <span className="text-red-700 dark:text-red-400">{geolocation.error} Mientras, se ordenan por nombre.</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void geolocation.requestPosition()}
                      className="min-h-11 cursor-pointer font-medium text-sky-700 underline dark:text-sky-300"
                    >
                      Usar mi ubicación para ordenar por cercanía
                    </button>
                  )}
                </div>
              )}

              {/* Cuántas zonas se ven y botón para quitar los filtros */}
              <div className="flex min-h-11 items-center justify-between gap-3 text-sm text-slate-500 dark:text-slate-400">
                <p aria-live="polite">{countLabel(visibleSpots.length, spots.length)}</p>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="min-h-11 cursor-pointer rounded-lg px-3 font-medium text-sky-700 hover:bg-sky-100 dark:text-sky-300 dark:hover:bg-slate-700"
                  >
                    Quitar filtros
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="mt-2">
            {view === 'mapa' && visibleSpots.length > 0 ? (
              <MapSuspense className="h-[60vh] min-h-80">
                <SpotsMap spots={visibleSpots} className="h-[60vh] min-h-80" />
              </MapSuspense>
            ) : (
              <SpotList
                spots={visibleSpots}
                distances={distances}
                emptyMessage={
                  spots.length === 0
                    ? 'Todavía no tienes zonas. Pulsa "Nueva zona" para añadir la primera.'
                    : 'Ninguna zona coincide con los filtros.'
                }
              />
            )}
          </div>
        </>
      )}
    </section>
  )
}
