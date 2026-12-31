import type { BestHours, BestHoursRating, Daylight } from '../../types'
import { formatHour, formatRelativeHour } from '../../utils/format'
import { BEST_HOURS_RATING_LABELS } from '../../utils/labels'
import { Card } from '../ui/Card'

const RATING_COLORS: Record<BestHoursRating, string> = {
  'muy buena': 'bg-green-100 text-green-800 border-green-300',
  buena: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  aceptable: 'bg-sky-50 text-sky-800 border-sky-200',
}

interface BestHoursCardProps {
  bestHours: BestHours
  daylight: Daylight[]
  now: string // Hora actual de la zona, para saber si algo es hoy o mañana
  className?: string
}

// El próximo amanecer y el próximo atardecer a partir de ahora, por orden de hora
function nextLight(daylight: Daylight[], now: string) {
  const sunrise = daylight.map((day) => day.sunrise).find((time) => time > now)
  const sunset = daylight.map((day) => day.sunset).find((time) => time > now)
  return [
    sunrise && { label: 'Amanecer', time: sunrise },
    sunset && { label: 'Atardecer', time: sunset },
  ]
    .filter((moment): moment is { label: string; time: string } => Boolean(moment))
    .sort((a, b) => a.time.localeCompare(b.time))
}

// Mejores horas para pescar en las próximas 24 horas (las calcula el backend,
// ver docs/design.md, apartado 8.2), con el próximo amanecer y atardecer
export function BestHoursCard({ bestHours, daylight, now, className }: BestHoursCardProps) {
  const light = nextLight(daylight, now)

  return (
    <Card title="Mejores horas para pescar" className={className}>
      {bestHours.windows.length === 0 ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
          No hay buenas horas en las próximas 24 horas: el mar o el viento están mal todo el día.
        </p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {bestHours.windows.map((window) => (
            <li key={window.start} className="rounded-xl bg-sky-50 p-3 dark:bg-slate-700">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                  {formatRelativeHour(window.start, now)} – {formatHour(window.end)}
                </p>
                <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${RATING_COLORS[window.rating]}`}>
                  {BEST_HOURS_RATING_LABELS[window.rating]}
                </span>
              </div>
              <ul className="mt-2 flex flex-wrap gap-1" aria-label="Por qué">
                {window.reasons.map((reason) => (
                  <li
                    key={reason}
                    className="rounded-full bg-white px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {reason}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}

      {light.length > 0 && (
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
          {light.map((moment) => `${moment.label} ${formatRelativeHour(moment.time, now)}`).join(' · ')}
        </p>
      )}

      <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
        Orientativo. Se puntúa cada hora por el mar y el viento, la marea subiendo, el amanecer y el atardecer
        y la presión. Las horas con el mar o el viento malos nunca se recomiendan.
      </p>
    </Card>
  )
}
