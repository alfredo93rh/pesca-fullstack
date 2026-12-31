import { divIcon } from 'leaflet'

// Configuración común de los mapas (ver docs/components.md, apartado "Mapas").
//
// Los mapas son de OpenStreetMap, un mapa del mundo libre hecho por voluntarios.
// Se pueden usar gratis en proyectos pequeños como este si se cita su autoría
// (por eso el texto "© OpenStreetMap" en la esquina del mapa) y no se hace un uso masivo.
export const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
export const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>'

// Centro y zoom de partida cuando todavía no hay ningún punto: la península ibérica entera
export const DEFAULT_CENTER: [number, number] = [40.2, -3.7]
export const DEFAULT_ZOOM = 5
export const SPOT_ZOOM = 13 // Al mirar una zona concreta: se ven la playa y el pueblo

// Chincheta del mapa. Leaflet trae una de imagen, pero con Vite sus archivos no se
// encuentran sin configurar nada más. Esta se dibuja con SVG dentro de la propia página
// y además tiene los colores de la app.
export const pinIcon = divIcon({
  className: '', // Sin el fondo blanco que Leaflet pone por defecto a estos iconos
  html: `<svg width="32" height="42" viewBox="0 0 32 42" aria-hidden="true">
    <path d="M16 1C8 1 1.5 7.3 1.5 15.2 1.5 26 16 41 16 41s14.5-15 14.5-25.8C30.5 7.3 24 1 16 1z" fill="#0284c7" stroke="#ffffff" stroke-width="2"/>
    <circle cx="16" cy="15" r="5.5" fill="#ffffff"/>
  </svg>`,
  iconSize: [32, 42],
  iconAnchor: [16, 41], // El punto de la chincheta que toca el mapa: la punta de abajo
  popupAnchor: [0, -36],
})
