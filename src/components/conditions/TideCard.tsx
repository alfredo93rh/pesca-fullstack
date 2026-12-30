import type { TideInfo, TideState } from '../../types'
import { formatHour, formatNumber } from '../../utils/format'
import { Card } from '../ui/Card'

const STATE_LABELS: Record<TideState, string> = {
  subiendo: 'Subiendo',
  bajando: 'Bajando',
  pleamar: 'Pleamar (marea alta)',
  bajamar: 'Bajamar (marea baja)',
}

interface TideCardProps {
  tide: TideInfo
  now: string // Hora actual de la zona, para saber si un evento es hoy o mañana
  className?: string
}

// "15:40" si es hoy; "mañana 03:25" si es otro día
function eventTime(time: string, now: string) {
  return time.slice(0, 10) === now.slice(0, 10) ? formatHour(time) : `mañana ${formatHour(time)}`
}

// Estado de la marea y próximas pleamares y bajamares
export function TideCard({ tide, now, className }: TideCardProps) {
  return (
    <Card title="Marea" className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-xl font-semibold text-slate-800 dark:text-slate-100">{STATE_LABELS[tide.state]}</p>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Diferencia en 24 h: {formatNumber(tide.range, 1)} m
        </p>
      </div>

      {!tide.significant && (
        <p className="mt-3 rounded-xl bg-sky-50 p-3 text-sm text-slate-600 dark:bg-slate-700 dark:text-slate-300">
          En esta zona la marea es muy pequeña (menos de 30 cm) y apenas se nota. Es lo normal en el
          Mediterráneo.
        </p>
      )}

      {tide.events.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {tide.events.map((event) => (
            <li key={event.time} className="rounded-xl bg-sky-50 p-3 dark:bg-slate-700">
              <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">{event.type}</p>
              <p className="mt-1 font-semibold text-slate-800 dark:text-slate-100">{eventTime(event.time, now)}</p>
              {/* Cuánto sube o baja el agua desde la marea anterior. No se muestra la altura
                  porque Open-Meteo la mide desde el nivel medio del mar y las tablas oficiales
                  desde el cero hidrográfico: los números no coincidirían y confundirían. */}
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {event.type === 'pleamar' ? 'Sube' : 'Baja'} {formatNumber(event.change, 1)} m
              </p>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">
        Horas y alturas aproximadas, calculadas con un modelo de baja resolución: en bahías, rías y
        puertos pueden variar. No sirven para navegar; para eso consulta las tablas oficiales de mareas.
      </p>
    </Card>
  )
}
