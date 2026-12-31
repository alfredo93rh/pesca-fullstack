import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api } from '../api/client'
import { SpotForm } from '../components/spots/SpotForm'
import { buttonClasses } from '../components/ui/buttonStyles'
import { Card } from '../components/ui/Card'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Loader } from '../components/ui/Loader'
import { useSpot } from '../hooks/useSpots'
import type { CreateSpotInput, Spot } from '../types'
import { getErrorMessage } from '../utils/errors'
import { formatLocation } from '../utils/location'
import { scrollBehavior } from '../utils/motion'
import type { SpotFormValues } from '../utils/spotValidation'
import { BackLink } from '../components/ui/BackLink'

// Formulario de zona. La misma página sirve para dos rutas:
// - /spots/new       → crear una zona (no hay :id en la URL)
// - /spots/:id/edit  → editar una zona existente (sí hay :id)
export function SpotFormPage() {
  const { id } = useParams()
  return id === undefined ? <CreateSpot /> : <EditSpot id={id} />
}

// Estado del envío a la API, común a crear y editar
function useSaveSpot(save: (data: CreateSpotInput) => Promise<Spot>, successMessage: string) {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  async function handleSubmit(data: CreateSpotInput) {
    setSubmitting(true)
    setServerError(null)
    try {
      const spot = await save(data)
      // Se va al detalle de la zona y se le pasa el mensaje de confirmación en el "state"
      // de la navegación (no aparece en la URL). replace: al volver atrás no se vuelve al formulario.
      navigate(`/spots/${spot.id}`, { replace: true, state: { message: successMessage } })
    } catch (err) {
      setServerError(getErrorMessage(err))
      setSubmitting(false)
      window.scrollTo({ top: 0, behavior: scrollBehavior() }) // Para que se vea el error
    }
  }

  return { submitting, serverError, handleSubmit }
}

function CreateSpot() {
  const navigate = useNavigate()
  const { submitting, serverError, handleSubmit } = useSaveSpot(api.createSpot, 'Zona creada correctamente.')

  return (
    <section className="mx-auto max-w-2xl space-y-4">
      <div>
        <BackLink to="/" label="Mis zonas" />
        <h1 className="mt-2 text-2xl font-bold text-sky-800 dark:text-sky-300">Nueva zona</h1>
      </div>
      <Card>
        <SpotForm
          submitLabel="Crear zona"
          submitting={submitting}
          serverError={serverError}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/')}
        />
      </Card>
    </section>
  )
}

function EditSpot({ id }: { id: string }) {
  const navigate = useNavigate()
  const { spot, loading, error } = useSpot(id)
  const { submitting, serverError, handleSubmit } = useSaveSpot(
    (data) => api.updateSpot(id, data),
    'Cambios guardados.',
  )

  if (loading) return <Loader message="Cargando zona…" />

  if (error || !spot) {
    return (
      <section className="mx-auto max-w-2xl space-y-4">
        <ErrorMessage message={error ?? 'No se ha encontrado la zona.'} />
        <Link to="/" className={buttonClasses('secondary')}>
          Volver a mis zonas
        </Link>
      </section>
    )
  }

  // Valores iniciales del formulario a partir de la zona guardada
  const initialValues: SpotFormValues = {
    name: spot.name,
    type: spot.type,
    location: formatLocation(spot),
    notes: spot.notes ?? '',
  }

  return (
    <section className="mx-auto max-w-2xl space-y-4">
      <div>
        <BackLink to={`/spots/${id}`} label={spot.name} />
        <h1 className="mt-2 text-2xl font-bold text-sky-800 dark:text-sky-300">Editar zona</h1>
      </div>
      <Card>
        {/* El formulario solo se pinta cuando ya se tiene la zona, así puede usar sus
            datos como valores iniciales de useState sin necesidad de un useEffect */}
        <SpotForm
          initialValues={initialValues}
          submitLabel="Guardar cambios"
          submitting={submitting}
          serverError={serverError}
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/spots/${id}`)}
        />
      </Card>
    </section>
  )
}
