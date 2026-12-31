import { useCallback, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { api } from '../api/client'
import { SpotConditionsSection } from '../components/conditions/SpotConditionsSection'
import { Button } from '../components/ui/Button'
import { buttonClasses } from '../components/ui/buttonStyles'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Loader } from '../components/ui/Loader'
import { Modal } from '../components/ui/Modal'
import { useSpot } from '../hooks/useSpots'
import { getErrorMessage } from '../utils/errors'
import { formatNumber } from '../utils/format'
import { SPOT_TYPE_LABELS } from '../utils/labels'
import { BackLink } from '../components/ui/BackLink'
import { SpotsMap } from '../components/map'
import { MapSuspense } from '../components/map/MapSuspense'

// Página de detalle de una zona: /spots/:id
// useParams() lee el ":id" de la URL. Por ejemplo, en /spots/abc123 devuelve { id: 'abc123' }.
export function SpotDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  // Mensaje de confirmación que envía el formulario al crear o editar (en el "state" de la navegación)
  const location = useLocation()
  const successMessage = (location.state as { message?: string } | null)?.message
  const { spot, loading, error } = useSpot(id)
  // La lista de zonas del mapa (solo esta). useMemo: si fuera un array nuevo en cada render,
  // el mapa volvería a centrarse en la zona cada vez, aunque el usuario lo hubiera movido
  const mapSpots = useMemo(() => (spot ? [spot] : []), [spot])

  // Estado del modal de borrado
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  // useCallback: el Modal usa onCancel dentro de un useEffect (tecla Escape).
  // Si la función fuera nueva en cada render, ese efecto se repetiría sin necesidad.
  const closeModal = useCallback(() => {
    setConfirmOpen(false)
    setDeleteError(null)
  }, [])

  const handleDelete = useCallback(async () => {
    setDeleting(true)
    setDeleteError(null)
    try {
      await api.deleteSpot(id)
      navigate('/', { replace: true }) // replace: al volver atrás no se vuelve a la zona borrada
    } catch (err) {
      setDeleteError(getErrorMessage(err))
      setDeleting(false)
    }
  }, [id, navigate])

  if (loading) return <Loader message="Cargando zona…" />

  if (error || !spot) {
    return (
      <section className="space-y-4">
        <ErrorMessage message={error ?? 'No se ha encontrado la zona.'} />
        <Link to="/" className={buttonClasses('secondary')}>
          Volver a mis zonas
        </Link>
      </section>
    )
  }

  return (
    <section className="space-y-4">
      <div>
        <BackLink to="/" label="Mis zonas" />
        <h1 className="mt-2 text-2xl font-bold text-sky-800 dark:text-sky-300">{spot.name}</h1>
        <p className="text-slate-500 dark:text-slate-400">
          {SPOT_TYPE_LABELS[spot.type]} · {formatNumber(spot.latitude, 5)}, {formatNumber(spot.longitude, 5)}
        </p>
        {spot.notes && <p className="mt-2 text-slate-600 dark:text-slate-300">{spot.notes}</p>}
      </div>

      {successMessage && (
        <p className="rounded-xl border border-green-200 bg-green-50 p-3 text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-200 motion-safe:animate-fade-up" role="status">
          {successMessage}
        </p>
      )}

      {/* Mapa con la ubicación de la zona (se carga aparte: Leaflet solo se descarga aquí) */}
      <MapSuspense className="h-48 lg:h-64">
        <SpotsMap spots={mapSpots} showLinks={false} className="h-48 lg:h-64" />
      </MapSuspense>

      {/* Índice de pesca, condiciones actuales y previsión por horas (carga, error con reintentar y datos) */}
      <SpotConditionsSection spotId={spot.id} />

      <div className="flex flex-col gap-2 sm:flex-row">
        <Link to={`/spots/${spot.id}/edit`} className={buttonClasses('secondary')}>
          Editar zona
        </Link>
        <Button variant="danger" onClick={() => setConfirmOpen(true)}>
          Borrar zona
        </Button>
      </div>

      <Modal
        open={confirmOpen}
        title="¿Borrar esta zona?"
        confirmLabel="Borrar"
        danger
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={closeModal}
      >
        <p>
          Se borrará <strong>{spot.name}</strong>. Esta acción no se puede deshacer.
        </p>
        {deleteError && <p className="mt-2 text-sm text-red-700 dark:text-red-400">{deleteError}</p>}
      </Modal>
    </section>
  )
}
