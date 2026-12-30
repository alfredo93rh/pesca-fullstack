// Lee unas coordenadas a partir del texto que pega el usuario.
// La idea es que nunca tenga que escribirlas a mano: las copia de Google Maps
// (o las rellena el botón "Usar mi ubicación actual") y aquí se interpretan.
//
// Formatos admitidos:
//   43.31812, -1.98712                  (copiadas de Google Maps)
//   43,31812 -1,98712                   (con coma decimal, formato español)
//   43°19'05.2"N 1°59'13.6"W            (grados, minutos y segundos)
//   https://www.google.com/maps/place/.../@43.318,-1.987,15z/...   (enlace largo)
//   https://www.google.com/maps?q=43.318,-1.987

export interface ParsedLocation {
  latitude: number
  longitude: number
}

export type ParseResult = { ok: true; location: ParsedLocation } | { ok: false; error: string }

// Redondea a 5 decimales (precisión de aproximadamente 1 metro), igual que el backend
export function roundCoordinate(value: number): number {
  return Math.round(value * 100_000) / 100_000
}

function checkRanges(latitude: number, longitude: number): ParseResult {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return { ok: false, error: 'No se han podido leer las coordenadas.' }
  }
  if (latitude < -90 || latitude > 90) {
    return { ok: false, error: 'La latitud (primer número) debe estar entre -90 y 90.' }
  }
  if (longitude < -180 || longitude > 180) {
    return { ok: false, error: 'La longitud (segundo número) debe estar entre -180 y 180.' }
  }
  return {
    ok: true,
    location: { latitude: roundCoordinate(latitude), longitude: roundCoordinate(longitude) },
  }
}

// Enlaces de Google Maps: busca las coordenadas dentro de la dirección
function parseGoogleMapsUrl(text: string): ParseResult | null {
  // Lugar marcado en un enlace de "place": ...!3d43.318!4d-1.987...
  const place = text.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/)
  if (place) return checkRanges(Number(place[1]), Number(place[2]))

  // Búsqueda: ?q=43.318,-1.987 o query=43.318,-1.987
  const query = text.match(/[?&](?:q|query|ll)=(-?\d+(?:\.\d+)?)(?:,|%2C)\s*(-?\d+(?:\.\d+)?)/i)
  if (query) return checkRanges(Number(query[1]), Number(query[2]))

  // Centro del mapa: /@43.318,-1.987,15z
  const at = text.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/)
  if (at) return checkRanges(Number(at[1]), Number(at[2]))

  return null
}

// Grados, minutos y segundos: 43°19'05.2"N 1°59'13.6"W
function parseDms(text: string): ParseResult | null {
  const pattern = /(\d+(?:[.,]\d+)?)\s*°\s*(?:(\d+(?:[.,]\d+)?)\s*['′])?\s*(?:(\d+(?:[.,]\d+)?)\s*["″])?\s*([NSEWO])/gi
  const parts = [...text.matchAll(pattern)]
  if (parts.length !== 2) return null

  const toDecimal = (match: RegExpMatchArray) => {
    const [deg, min = '0', sec = '0'] = [match[1], match[2], match[3]].map((v) => v?.replace(',', '.'))
    const value = Number(deg) + Number(min) / 60 + Number(sec) / 3600
    const direction = match[4].toUpperCase()
    return direction === 'S' || direction === 'W' || direction === 'O' ? -value : value
  }

  let latitude = toDecimal(parts[0])
  let longitude = toDecimal(parts[1])
  // Si vienen al revés (primero E/O y luego N/S), se intercambian
  if (/[EWO]/i.test(parts[0][4]) && /[NS]/i.test(parts[1][4])) {
    ;[latitude, longitude] = [longitude, latitude]
  }
  return checkRanges(latitude, longitude)
}

export function parseLocation(input: string): ParseResult {
  const text = input.trim()
  if (text === '') return { ok: false, error: 'La ubicación es obligatoria.' }

  if (/maps\.app\.goo\.gl|goo\.gl\/maps/i.test(text)) {
    return {
      ok: false,
      error:
        'Los enlaces cortos de Google Maps no incluyen las coordenadas. Copia los números de la ubicación (mira la ayuda).',
    }
  }

  if (/^https?:\/\//i.test(text)) {
    return (
      parseGoogleMapsUrl(text) ?? {
        ok: false,
        error: 'No se han encontrado coordenadas en el enlace. Copia los números de la ubicación (mira la ayuda).',
      }
    )
  }

  const dms = parseDms(text)
  if (dms) return dms

  // Dos números decimales. Cada número puede usar punto o coma decimal:
  // en "43.318, -1.987" la coma separa; en "43,318 -1,987" la coma es decimal.
  const numbers = text.match(/-?\d+(?:[.,]\d+)?/g) ?? []
  if (numbers.length !== 2) {
    return {
      ok: false,
      error: 'Escribe o pega dos números: latitud y longitud. Por ejemplo: 43.318, -1.987',
    }
  }
  const [latitude, longitude] = numbers.map((n) => Number(n.replace(',', '.')))
  return checkRanges(latitude, longitude)
}

// Texto para mostrar o rellenar el campo a partir de unas coordenadas
export function formatLocation({ latitude, longitude }: ParsedLocation): string {
  return `${roundCoordinate(latitude)}, ${roundCoordinate(longitude)}`
}

// Enlace para ver el punto en Google Maps
export function googleMapsUrl({ latitude, longitude }: ParsedLocation): string {
  return `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
}
