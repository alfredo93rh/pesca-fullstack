import { Link } from 'react-router'
import { useSpotConditions } from '../../hooks/useSpots'
import { buttonClasses } from '../ui/buttonStyles'
import { ErrorMessage } from '../ui/ErrorMessage'
import { Loader } from '../ui/Loader'
import { ConditionsPanel } from './ConditionsPanel'
import { FishingIndexCard } from './FishingIndexCard'
import { HourlyForecast } from './HourlyForecast'
import { TideCard } from './TideCard'

interface SpotConditionsSectionProps {
  spotId: string
}

// Hora local del dispositivo a partir de una fecha ISO: "2026-12-30T12:05:00Z" → "13:05"
function formatUpdatedAt(iso: string): string {
  return new Date(iso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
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
      {/* En el móvil y la tablet las tarjetas van una debajo de otra (en este orden).
          En el ordenador (lg:) se colocan en una cuadrícula de 5 columnas:
            ┌ índice (2) ┬──── condiciones (3) ────┐
            ├──────── marea (las 5 columnas) ──────┤
            └── previsión por horas (las 5 columnas) ┘ */}
      <div className="space-y-4 lg:grid lg:grid-cols-5 lg:gap-4 lg:space-y-0">
        <FishingIndexCard index={conditions.fishingIndex} className="lg:col-span-2" />
        <ConditionsPanel conditions={conditions.current} className="lg:col-span-3" />
        {/* La marea solo aparece si Open-Meteo tiene datos del nivel del mar para la zona */}
        {conditions.tide && (
          <TideCard tide={conditions.tide} now={conditions.current.time} className="lg:col-span-5" />
        )}
        <HourlyForecast hours={conditions.hourly} className="lg:col-span-5" />
      </div>

      {/* Cuándo se consultaron los datos, botón para actualizar y fuente (Open-Meteo pide citarla) */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <p>
          Actualizado a las {formatUpdatedAt(conditions.generatedAt)} · Datos de{' '}
          <a
            href="https://open-meteo.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            Open-Meteo
          </a>
        </p>
        <button
          type="button"
          onClick={retry}
          className="min-h-11 rounded-lg px-3 font-medium text-sky-700 hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-slate-700"
        >
          Actualizar
        </button>
      </div>
    </>
  )
}
