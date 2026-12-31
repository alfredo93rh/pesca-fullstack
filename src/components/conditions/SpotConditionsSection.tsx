import { Link } from 'react-router'
import { useSpotConditions } from '../../hooks/useSpots'
import { buttonClasses } from '../ui/buttonStyles'
import { ErrorMessage } from '../ui/ErrorMessage'
import { Loader } from '../ui/Loader'
import { BestHoursCard } from './BestHoursCard'
import { ConditionsPanel } from './ConditionsPanel'
import { FishingIndexCard } from './FishingIndexCard'
import { HourlyForecast } from './HourlyForecast'
import { TideCard } from './TideCard'

interface SpotConditionsSectionProps {
  spotId: string
}

// Las tarjetas aparecen una detrás de otra cuando llegan los datos (animación "fade-up").
// El retraso de cada una se pone con una clase de Tailwind con valor libre: [animation-delay:…]
const appear = (delay: string) => `motion-safe:animate-fade-up ${delay}`

// Hora de la consulta en la zona horaria de la zona de pesca, la misma que usan la previsión
// y la marea: "2026-12-30T12:05:00Z" con "Europe/Madrid" → "13:05".
// Si la zona horaria no fuera válida, se usa la del dispositivo.
function formatUpdatedAt(iso: string, timeZone: string): string {
  const options: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' }
  try {
    return new Date(iso).toLocaleTimeString('es-ES', { ...options, timeZone })
  } catch {
    return new Date(iso).toLocaleTimeString('es-ES', options)
  }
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
            ├──── mejores horas (las 5 columnas) ───┤
            ├──────── marea (las 5 columnas) ──────┤
            └── previsión por horas (las 5 columnas) ┘ */}
      <div className="space-y-4 lg:grid lg:grid-cols-5 lg:gap-4 lg:space-y-0">
        <FishingIndexCard index={conditions.fishingIndex} className={`lg:col-span-2 ${appear('')}`} />
        <ConditionsPanel
          conditions={conditions.current}
          className={`lg:col-span-3 ${appear('motion-safe:[animation-delay:60ms]')}`}
        />
        <BestHoursCard
          bestHours={conditions.bestHours}
          daylight={conditions.daylight}
          now={conditions.current.time}
          className={`lg:col-span-5 ${appear('motion-safe:[animation-delay:120ms]')}`}
        />
        {/* La marea solo aparece si Open-Meteo tiene datos del nivel del mar para la zona */}
        {conditions.tide && (
          <TideCard
            tide={conditions.tide}
            now={conditions.current.time}
            className={`lg:col-span-5 ${appear('motion-safe:[animation-delay:180ms]')}`}
          />
        )}
        <HourlyForecast
          hours={conditions.hourly}
          bestWindows={conditions.bestHours.windows}
          className={`lg:col-span-5 ${appear('motion-safe:[animation-delay:240ms]')}`}
        />
      </div>

      {/* Cuándo se consultaron los datos, botón para actualizar y fuente (Open-Meteo pide citarla) */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <p>
          Actualizado a las {formatUpdatedAt(conditions.generatedAt, conditions.timezone)} · Datos de{' '}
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
          className="min-h-11 cursor-pointer rounded-lg px-3 font-medium text-sky-700 hover:bg-sky-100 dark:text-sky-300 dark:hover:bg-slate-700"
        >
          Actualizar
        </button>
      </div>
    </>
  )
}
