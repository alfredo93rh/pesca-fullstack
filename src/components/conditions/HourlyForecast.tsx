import { useMemo } from 'react'
import { usePreferences } from '../../hooks/usePreferences'
import type { BestHoursWindow, ConditionsSnapshot } from '../../types'
import { formatHour, formatNumber, formatWindSpeed } from '../../utils/format'
import { Card } from '../ui/Card'

// Valores a partir de los cuales una hora se marca como "complicada".
// Son los mismos umbrales de "mala" que usa el índice de pesca en el backend
// (server/src/services/fishingIndex.service.ts). Si se cambian allí, hay que cambiarlos aquí.
const ROUGH = {
  waveHeight: 2, // m
  windSpeed: 35, // km/h
  windGusts: 50, // km/h
}

// Presión: una bajada de más de 3 hPa en 3 horas suele anunciar un cambio de tiempo.
// Es el mismo criterio que usa el backend para el aviso de la presión actual.
const PRESSURE_FAST_DROP = -3 // hPa en 3 horas
const PRESSURE_TREND_24H = 3 // hPa: menos de esto en 24 h se considera estable

interface HourlyForecastProps {
  hours: ConditionsSnapshot[] // La primera es la hora actual
  bestWindows?: BestHoursWindow[] // Mejores horas: se marcan en verde en la lista
  className?: string
}

// ¿Está la hora dentro de alguna franja de mejores horas? (desde start hasta antes de end)
function isBestHour(time: string, windows: BestHoursWindow[]) {
  return windows.some((window) => time >= window.start && time < window.end)
}

// Clase de color para un valor: ámbar si supera el umbral; si no, el color normal
function roughClass(isRough: boolean, normal = '') {
  return isRough ? 'font-semibold text-amber-700 dark:text-amber-400' : normal
}

// "a las 18:00" si es hoy; "mañana a las 02:00" si es otro día
function whenLabel(time: string, firstTime: string) {
  const sameDay = time.slice(0, 10) === firstTime.slice(0, 10)
  return `${sameDay ? '' : 'mañana '}a las ${formatHour(time)}`
}

// Previsión de las próximas 24 horas: resumen y lista que se desliza en horizontal
export function HourlyForecast({ hours, bestWindows = [], className }: HourlyForecastProps) {
  const { windUnit } = usePreferences()

  // useMemo: el resumen recorre las 24 horas; solo se recalcula si cambian los datos
  const summary = useMemo(() => {
    const waves = hours.map((h) => h.marine?.waveHeight).filter((v): v is number => v !== undefined)
    const roughHours = hours.filter(
      (h) =>
        (h.marine?.waveHeight ?? 0) >= ROUGH.waveHeight ||
        h.windSpeed > ROUGH.windSpeed ||
        h.windGusts > ROUGH.windGusts,
    )
    return {
      minWave: waves.length > 0 ? Math.min(...waves) : null,
      maxWave: waves.length > 0 ? Math.max(...waves) : null,
      maxWind: Math.max(...hours.map((h) => h.windSpeed)),
      maxGusts: Math.max(...hours.map((h) => h.windGusts)),
      rainHours: hours.filter((h) => h.precipitation > 0).length,
      firstRoughHour: roughHours[0]?.time ?? null,
      // Presión al principio y al final de las 24 horas
      pressureStart: hours[0].pressure,
      pressureEnd: hours[hours.length - 1].pressure,
      // Primera hora en la que la presión ha bajado más de 3 hPa respecto a 3 horas antes
      fastDropHour:
        hours.find((h, i) => i >= 3 && h.pressure - hours[i - 3].pressure < PRESSURE_FAST_DROP)?.time ??
        null,
    }
  }, [hours])

  if (hours.length === 0) return null

  const pressureDiff = summary.pressureEnd - summary.pressureStart
  const pressureTrend =
    pressureDiff <= -PRESSURE_TREND_24H ? 'bajando' : pressureDiff >= PRESSURE_TREND_24H ? 'subiendo' : 'estable'

  return (
    <Card title="Próximas 24 horas" className={className}>
      {/* Resumen */}
      <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
        {summary.minWave !== null && summary.maxWave !== null && (
          <li>
            {summary.minWave === summary.maxWave ? (
              <>
                Olas de <strong>{formatNumber(summary.maxWave, 2)} m</strong> todo el día
              </>
            ) : (
              <>
                Olas entre <strong>{formatNumber(summary.minWave, 2)}</strong> y{' '}
                <strong>{formatNumber(summary.maxWave, 2)} m</strong>
              </>
            )}
          </li>
        )}
        <li>
          Viento máximo <strong>{formatWindSpeed(summary.maxWind, windUnit)}</strong>, rachas de hasta{' '}
          <strong>{formatWindSpeed(summary.maxGusts, windUnit)}</strong>
        </li>
        <li>
          Presión <strong>{pressureTrend}</strong>: de {formatNumber(summary.pressureStart, 0)} a{' '}
          {formatNumber(summary.pressureEnd, 0)} hPa
          {summary.fastDropHour &&
            `, con una bajada rápida ${whenLabel(summary.fastDropHour, hours[0].time)} (posible cambio de tiempo)`}
        </li>
        <li>{summary.rainHours > 0 ? `Lluvia prevista en ${summary.rainHours} h` : 'Sin lluvia prevista'}</li>
      </ul>

      {summary.firstRoughHour && (
        <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
          <span className="font-semibold">Atención: </span>
          las condiciones empeoran {whenLabel(summary.firstRoughHour, hours[0].time)} (marcado en color
          en la lista).
        </p>
      )}

      {bestWindows.length > 0 && (
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
          <span className="mr-1 inline-block h-3 w-3 rounded-full border-2 border-green-500 align-middle" aria-hidden="true" />
          Las horas con borde verde son las mejores para pescar.
        </p>
      )}

      {/* Lista por horas. En el móvil y la tablet se desliza con el dedo (overflow-x-auto).
          En el ordenador (lg:) hay sitio de sobra: se muestran las 24 horas en una cuadrícula
          de 8 columnas (3 filas), sin tener que desplazarse */}
      <div className="-mx-4 mt-4 overflow-x-auto px-4 pb-2 lg:mx-0 lg:overflow-visible lg:px-0">
        <ol className="flex gap-2 lg:grid lg:grid-cols-8">
          {hours.map((hour, index) => {
            const nextDay = index > 0 && hour.time.slice(0, 10) !== hours[index - 1].time.slice(0, 10)
            const best = isBestHour(hour.time, bestWindows)
            return (
              <li
                key={hour.time}
                className={`w-24 shrink-0 rounded-xl border-2 bg-sky-50 p-3 text-center text-sm lg:w-auto dark:bg-slate-700 ${
                  best ? 'border-green-500' : 'border-transparent'
                } ${nextDay ? 'ml-3 lg:ml-0' : ''}`}
              >
                <p className="font-semibold text-slate-800 dark:text-slate-100">
                  {index === 0 ? 'Ahora' : formatHour(hour.time)}
                </p>
                {nextDay && <p className="text-xs text-sky-700 dark:text-sky-300">Mañana</p>}
                {best && <p className="text-xs font-semibold text-green-700 dark:text-green-400">Buena hora</p>}
                {hour.marine && (
                  <p className={`mt-2 ${roughClass(hour.marine.waveHeight >= ROUGH.waveHeight)}`}>
                    {formatNumber(hour.marine.waveHeight, 1)} m
                  </p>
                )}
                <p className={`mt-1 ${roughClass(hour.windSpeed > ROUGH.windSpeed)}`}>
                  {formatWindSpeed(hour.windSpeed, windUnit)}
                </p>
                <p
                  className={`text-xs ${roughClass(hour.windGusts > ROUGH.windGusts, 'text-slate-500 dark:text-slate-400')}`}
                >
                  rachas {formatWindSpeed(hour.windGusts, windUnit)}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {formatNumber(hour.pressure, 0)} hPa
                </p>
                {hour.precipitation > 0 && (
                  <p className="mt-1 text-xs text-sky-700 dark:text-sky-300">
                    {formatNumber(hour.precipitation)} mm
                  </p>
                )}
              </li>
            )
          })}
        </ol>
      </div>
      <p className="mt-2 text-xs text-slate-400 lg:hidden dark:text-slate-500">Desliza para ver más horas →</p>
    </Card>
  )
}
