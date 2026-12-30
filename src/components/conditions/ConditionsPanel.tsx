import { usePreferences } from '../../hooks/usePreferences'
import type { CurrentConditions } from '../../types'
import { degreesToCompass, formatNumber, formatWindSpeed } from '../../utils/format'
import { PRESSURE_TREND_LABELS } from '../../utils/labels'
import { Card } from '../ui/Card'

interface ConditionsPanelProps {
  conditions: CurrentConditions
  className?: string
}

// Un dato del panel: etiqueta, valor principal y detalle opcional
function Item({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="rounded-xl bg-sky-50 dark:bg-slate-700 p-3">
      <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-1 text-xl font-semibold text-slate-800 dark:text-slate-100">{value}</p>
      {detail && <p className="text-sm text-slate-500 dark:text-slate-400">{detail}</p>}
    </div>
  )
}

// Panel con las condiciones actuales de una zona
export function ConditionsPanel({ conditions, className }: ConditionsPanelProps) {
  const { marine } = conditions
  // Unidad del viento elegida en los Ajustes (se lee del Context de preferencias)
  const { windUnit } = usePreferences()

  return (
    <Card title="Condiciones ahora" className={className}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {marine && (
          <>
            <Item
              label="Olas"
              value={`${formatNumber(marine.waveHeight, 2)} m`}
              detail={`Periodo ${formatNumber(marine.wavePeriod)} s · ${degreesToCompass(marine.waveDirection)}`}
            />
            <Item label="Temperatura del agua" value={`${formatNumber(marine.seaTemperature)} °C`} />
          </>
        )}
        <Item
          label="Viento constante"
          value={formatWindSpeed(conditions.windSpeed, windUnit)}
          detail={`Del ${degreesToCompass(conditions.windDirection)}`}
        />
        <Item label="Rachas" value={formatWindSpeed(conditions.windGusts, windUnit)} detail="Momentos puntuales" />
        <Item
          label="Presión"
          value={`${formatNumber(conditions.pressure, 0)} hPa`}
          detail={`${PRESSURE_TREND_LABELS[conditions.pressureTrend]} (${formatNumber(conditions.pressureChange3h)} en 3 h)`}
        />
        <Item
          label="Temperatura"
          value={`${formatNumber(conditions.airTemperature)} °C`}
          detail={conditions.precipitation > 0 ? `Lluvia ${formatNumber(conditions.precipitation)} mm` : 'Sin lluvia'}
        />
      </div>
    </Card>
  )
}
