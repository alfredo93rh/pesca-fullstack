import 'leaflet/dist/leaflet.css'
import type { LeafletEventHandlerFnMap } from 'leaflet'
import { useEffect, useMemo } from 'react'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import type { ParsedLocation } from '../../utils/location'
import { roundCoordinate } from '../../utils/location'
import { DEFAULT_CENTER, DEFAULT_ZOOM, SPOT_ZOOM, TILE_ATTRIBUTION, TILE_URL, pinIcon } from './mapConfig'

interface LocationPickerMapProps {
  value: ParsedLocation | null // Punto marcado ahora (el que hay escrito en el campo de ubicación)
  onChange: (location: ParsedLocation) => void
}

// Escucha los clics (o toques) en el mapa
function ClickHandler({ onChange }: { onChange: LocationPickerMapProps['onChange'] }) {
  useMapEvents({
    click: (event) => onChange({ latitude: roundCoordinate(event.latlng.lat), longitude: roundCoordinate(event.latlng.lng) }),
  })
  return null
}

// Si el punto cambia desde fuera del mapa (botón del GPS o ubicación pegada),
// el mapa se mueve hasta él
function FollowValue({ value }: { value: ParsedLocation | null }) {
  const map = useMap()
  useEffect(() => {
    if (!value) return
    const zoom = Math.max(map.getZoom(), SPOT_ZOOM)
    map.setView([value.latitude, value.longitude], zoom)
  }, [map, value])
  return null
}

// Mapa para elegir la ubicación de una zona: un toque en el mapa pone la chincheta,
// y la chincheta se puede arrastrar para afinar. Se usa en el formulario (SpotForm).
// Se carga aparte (lazy) porque Leaflet ocupa bastante y solo hace falta al abrir el mapa.
export function LocationPickerMap({ value, onChange }: LocationPickerMapProps) {
  // Al soltar la chincheta después de arrastrarla, se guarda su nueva posición.
  // useMemo: el objeto de eventos solo se crea de nuevo si cambia onChange
  const markerEvents = useMemo<LeafletEventHandlerFnMap>(
    () => ({
      dragend: (event) => {
        const { lat, lng } = event.target.getLatLng()
        onChange({ latitude: roundCoordinate(lat), longitude: roundCoordinate(lng) })
      },
    }),
    [onChange],
  )

  return (
    // isolate: Leaflet usa capas con z-index altos; así no se pintan encima de la cabecera
    <div className="isolate h-72 overflow-hidden rounded-xl border border-slate-300 dark:border-slate-600">
      <MapContainer
        center={value ? [value.latitude, value.longitude] : DEFAULT_CENTER}
        zoom={value ? SPOT_ZOOM : DEFAULT_ZOOM}
        scrollWheelZoom // Zoom también con la rueda del ratón, además de con los botones + y −
        className="h-full w-full"
      >
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
        <ClickHandler onChange={onChange} />
        <FollowValue value={value} />
        {value && (
          <Marker
            position={[value.latitude, value.longitude]}
            icon={pinIcon}
            draggable
            eventHandlers={markerEvents}
            title="Ubicación de la zona (arrástrala para moverla)"
          />
        )}
      </MapContainer>
    </div>
  )
}
