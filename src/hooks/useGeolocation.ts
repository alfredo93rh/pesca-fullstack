import { useCallback, useState } from 'react'

export interface Coordinates {
  latitude: number
  longitude: number
  accuracy: number // Margen de error en metros
}

// Mensajes en español para cada error que puede dar el navegador
function geolocationErrorMessage(error: GeolocationPositionError): string {
  switch (error.code) {
    case error.PERMISSION_DENIED:
      return 'No has dado permiso para usar tu ubicación. Puedes activarlo en los ajustes del navegador.'
    case error.POSITION_UNAVAILABLE:
      return 'No se ha podido obtener tu ubicación. Comprueba que el GPS está activado.'
    case error.TIMEOUT:
      return 'La ubicación ha tardado demasiado. Inténtalo otra vez.'
    default:
      return 'No se ha podido obtener tu ubicación.'
  }
}

// Custom hook para pedir la ubicación del dispositivo (GPS en el móvil).
// No se pide al cargar la página: solo cuando el usuario pulsa el botón,
// porque el navegador muestra un aviso de permiso y conviene que sea a petición suya.
// Nota: el navegador solo permite la geolocalización en HTTPS o en localhost.
export function useGeolocation() {
  const [position, setPosition] = useState<Coordinates | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const requestPosition = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setError('Tu navegador no permite obtener la ubicación.')
      return
    }

    setLoading(true)
    setError(null)

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        })
        setLoading(false)
      },
      (err) => {
        setError(geolocationErrorMessage(err))
        setLoading(false)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    )
  }, [])

  return { position, loading, error, requestPosition }
}
