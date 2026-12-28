import { useSpotConditions } from '../../hooks/useSpots'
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
  const { conditions, loading, error, retry } = useSpotConditions(spotId)

  if (loading) return <Loader message="Consultando las condiciones…" />
  if (error) return <ErrorMessage message={error} onRetry={retry} />
  if (!conditions) return null

  return (
    <>
      <FishingIndexCard index={conditions.fishingIndex} />
      <ConditionsPanel conditions={conditions.current} />
    </>
  )
}
