import { Link } from 'react-router'
import { useSpotConditions } from '../../hooks/useSpots'
import { buttonClasses } from '../ui/buttonStyles'
import { ErrorMessage } from '../ui/ErrorMessage'
import { Loader } from '../ui/Loader'
import { ConditionsPanel } from './ConditionsPanel'
import { FishingIndexCard } from './FishingIndexCard'

interface SpotConditionsSectionProps {
  spotId: string
}

// Bloque de condiciones de una zona. Pide los datos a la API y muestra
// los tres estados de red: carga, error (con reintentar) y datos.
// Solo se monta cuando la zona existe, así no se piden condiciones de una zona que no existe.
export function SpotConditionsSection({ spotId }: SpotConditionsSectionProps) {
  const { conditions, loading, error, errorCode, retry } = useSpotConditions(spotId)

  if (loading) return <Loader message="Consultando las condiciones…" />

  // La ubicación no está en el mar: reintentar no sirve, hay que corregir la ubicación
  if (errorCode === 'NO_MARINE_DATA') {
    return (
      <div className="space-y-3">
        <ErrorMessage message="Esta ubicación no tiene datos del mar. Puede que el punto esté en tierra o lejos de la costa." />
        <Link to={`/spots/${spotId}/edit`} className={buttonClasses('secondary')}>
          Corregir la ubicación
        </Link>
      </div>
    )
  }

  if (error) return <ErrorMessage message={error} onRetry={retry} />
  if (!conditions) return null

  return (
    <>
      <FishingIndexCard index={conditions.fishingIndex} />
      <ConditionsPanel conditions={conditions.current} />
    </>
  )
}
