import { lazy } from 'react'

// Los mapas se cargan aparte (lazy loading), igual que las páginas (ver App.tsx):
// Leaflet y su CSS solo se descargan la primera vez que se abre un mapa.
// Siempre hay que usarlos dentro de un <Suspense> (ver MapSuspense).
export const LocationPickerMap = lazy(() =>
  import('./LocationPickerMap').then((module) => ({ default: module.LocationPickerMap })),
)
export const SpotsMap = lazy(() => import('./SpotsMap').then((module) => ({ default: module.SpotsMap })))
