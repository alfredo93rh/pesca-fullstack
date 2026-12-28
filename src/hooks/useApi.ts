import { useCallback, useEffect, useMemo, useState } from 'react'
import { getErrorMessage } from '../utils/errors'

// Lo que devuelve el hook: los tres estados de red y una función para reintentar
export interface ApiState<T> {
  data: T | null // Éxito: los datos de la API
  loading: boolean // Carga: la petición está en marcha
  error: string | null // Error: mensaje para el usuario
  retry: () => void // Repite la petición (botón "Reintentar")
}

// Resultado de una petición ya terminada, junto a la petición a la que pertenece
interface Result<T> {
  request: object
  data: T | null
  error: string | null
}

// Custom hook genérico: ejecuta una función que pide datos a la API y gestiona
// los estados de carga, éxito y error. Lo usan useSpots, useSpot y useSpotConditions.
//
// IMPORTANTE: "fetcher" debe ser una función estable (definida fuera del componente
// o envuelta en useCallback). Si cambiara en cada render, se pediría todo otra vez sin parar.
export function useApi<T>(fetcher: () => Promise<T>): ApiState<T> {
  // Cada vez que se pulsa "Reintentar" este número sube y se lanza la petición otra vez
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<Result<T> | null>(null)

  // Identificador de la petición actual. useMemo crea un objeto nuevo solo cuando
  // cambia la función o el número de intento, no en cada render.
  const request = useMemo(() => ({ fetcher, attempt }), [fetcher, attempt])

  useEffect(() => {
    // Si el componente desaparece o empieza otra petición antes de que esta termine,
    // se ignora su respuesta para no mostrar datos antiguos.
    let ignore = false

    request
      .fetcher()
      .then((data) => {
        if (!ignore) setResult({ request, data, error: null })
      })
      .catch((err: unknown) => {
        if (!ignore) setResult({ request, data: null, error: getErrorMessage(err) })
      })

    // Función de limpieza: React la ejecuta antes de la siguiente petición o al desmontar
    return () => {
      ignore = true
    }
  }, [request])

  // Si el último resultado no es de la petición actual, es que todavía está cargando
  const isCurrent = result?.request === request

  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  return {
    data: isCurrent ? result.data : null,
    loading: !isCurrent,
    error: isCurrent ? result.error : null,
    retry,
  }
}
