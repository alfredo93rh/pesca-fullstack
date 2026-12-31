import { Suspense } from 'react'
import type { ReactNode } from 'react'

interface MapSuspenseProps {
  children: ReactNode
  className?: string // La misma altura que tendrá el mapa, para que la página no "salte" al aparecer
}

// Mientras se descarga Leaflet, un recuadro del mismo tamaño que el mapa con "Cargando mapa…"
export function MapSuspense({ children, className = 'h-72' }: MapSuspenseProps) {
  return (
    <Suspense
      fallback={
        <div
          className={`flex items-center justify-center rounded-xl bg-slate-100 text-sm text-slate-500 dark:bg-slate-800 dark:text-slate-400 ${className}`}
          role="status"
        >
          Cargando mapa…
        </div>
      }
    >
      {children}
    </Suspense>
  )
}
