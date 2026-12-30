import type { FishingIndex } from '../../types'
import { Card } from '../ui/Card'
import { FishingIndexBadge } from './FishingIndexBadge'

interface FishingIndexCardProps {
  index: FishingIndex
  className?: string // Clases extra, por ejemplo para colocarla en la cuadrícula del detalle
}

// Índice de pesca completo: valoración, avisos destacados y motivos
export function FishingIndexCard({ index, className }: FishingIndexCardProps) {
  return (
    <Card className={className}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Índice de pesca</h2>
        <FishingIndexBadge level={index.level} />
      </div>

      {/* Avisos destacados, por ejemplo las rachas de viento */}
      {index.warnings.length > 0 && (
        <ul className="mt-4 space-y-2">
          {index.warnings.map((warning) => (
            <li key={warning} className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950 p-3 text-sm text-amber-900 dark:text-amber-100">
              <span className="font-semibold">Atención: </span>
              {warning}
            </li>
          ))}
        </ul>
      )}

      {/* Motivos de la valoración */}
      <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
        {index.reasons.map((reason) => (
          <li key={reason}>{reason}</li>
        ))}
      </ul>

      <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">
        Valoración orientativa a partir de modelos meteorológicos. No la uses como única fuente para
        decisiones de seguridad.
      </p>
    </Card>
  )
}
