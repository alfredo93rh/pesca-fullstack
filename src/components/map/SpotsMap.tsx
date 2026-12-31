import 'leaflet/dist/leaflet.css'
import { latLngBounds } from 'leaflet'
import { useEffect } from 'react'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import { Link } from 'react-router'
import type { Spot } from '../../types'
import { SPOT_TYPE_LABELS } from '../../utils/labels'
import { DEFAULT_CENTER, DEFAULT_ZOOM, SPOT_ZOOM, TILE_ATTRIBUTION, TILE_URL, pinIcon } from './mapConfig'

interface SpotsMapProps {
  spots: Spot[]
  showLinks?: boolean // En el detalle de una zona no hace falta el enlace "Ver zona"
  className?: string // Por ejemplo, la altura del mapa
}

// Ajusta el encuadre para que se vean todas las zonas
function FitToSpots({ spots }: { spots: Spot[] }) {
  const map = useMap()
  useEffect(() => {
    if (spots.length === 0) return
    if (spots.length === 1) {
      map.setView([spots[0].latitude, spots[0].longitude], SPOT_ZOOM)
      return
    }
    const bounds = latLngBounds(spots.map((spot) => [spot.latitude, spot.longitude] as [number, number]))
    // Más margen arriba: la chincheta mide 42 px por encima del punto
    map.fitBounds(bounds, { paddingTopLeft: [40, 60], paddingBottomRight: [40, 20], maxZoom: SPOT_ZOOM })
  }, [map, spots])
  return null
}

// Mapa con una chincheta por zona. Al tocarla se ve el nombre y el enlace a la zona.
// Se usa en Mis zonas (vista de mapa) y en el detalle de una zona (una sola chincheta).
// Se carga aparte (lazy), como LocationPickerMap.
export function SpotsMap({ spots, showLinks = true, className = 'h-96' }: SpotsMapProps) {
  return (
    <div className={`isolate overflow-hidden rounded-2xl shadow-sm ${className}`}>
      <MapContainer center={DEFAULT_CENTER} zoom={DEFAULT_ZOOM} scrollWheelZoom className="h-full w-full">
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
        <FitToSpots spots={spots} />
        {spots.map((spot) => (
          <Marker key={spot.id} position={[spot.latitude, spot.longitude]} icon={pinIcon} title={spot.name}>
            <Popup>
              <p className="!m-0 font-semibold">{spot.name}</p>
              <p className="!m-0 text-slate-500">{SPOT_TYPE_LABELS[spot.type]}</p>
              {showLinks && (
                <Link to={`/spots/${spot.id}`} className="mt-1 inline-block font-semibold">
                  Ver zona →
                </Link>
              )}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
