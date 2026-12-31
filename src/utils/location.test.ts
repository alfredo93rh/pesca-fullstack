import { describe, expect, it } from 'vitest'
import { formatLocation, googleMapsUrl, parseLocation } from './location'

// parseLocation entiende las coordenadas en los formatos que se copian de Google Maps.
// Es la parte del formulario con más casos distintos, por eso tiene tantos tests.

const concha = { latitude: 43.31812, longitude: -1.98712 }

describe('parseLocation', () => {
  it.each([
    ['decimales con punto (copiado de Google Maps)', '43.31812, -1.98712'],
    ['decimales con coma decimal', '43,31812 -1,98712'],
    ['con espacios de más', '   43.31812 ,   -1.98712  '],
    ['enlace con @', 'https://www.google.com/maps/place/Playa/@43.31812,-1.98712,15z/data=x'],
    ['enlace con ?q=', 'https://www.google.com/maps?q=43.31812,-1.98712'],
    ['enlace de un lugar con !3d y !4d', 'https://www.google.com/maps/place/x/data=!3d43.31812!4d-1.98712'],
  ])('entiende %s', (_case, text) => {
    expect(parseLocation(text)).toEqual({ ok: true, location: concha })
  })

  it('entiende grados, minutos y segundos', () => {
    const result = parseLocation('43°19\'05.2"N 1°59\'13.6"W')
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.location.latitude).toBeCloseTo(43.318, 3)
      expect(result.location.longitude).toBeCloseTo(-1.987, 3)
    }
  })

  it('redondea a 5 decimales, igual que el backend', () => {
    expect(parseLocation('43.3181234, -1.9871266')).toEqual({
      ok: true,
      location: { latitude: 43.31812, longitude: -1.98713 },
    })
  })

  it.each([
    ['vacío', '', 'La ubicación es obligatoria.'],
    ['un solo número', '43.318', 'Escribe o pega dos números'],
    ['texto sin números', 'playa de la concha', 'Escribe o pega dos números'],
    ['latitud imposible', '95, 10', 'La latitud (primer número) debe estar entre -90 y 90.'],
    ['longitud imposible', '40, 190', 'La longitud (segundo número) debe estar entre -180 y 180.'],
    ['enlace corto de Google Maps', 'https://maps.app.goo.gl/abc123', 'Los enlaces cortos'],
    ['enlace sin coordenadas', 'https://www.google.com/maps', 'No se han encontrado coordenadas'],
  ])('da un error claro si es %s', (_case, text, message) => {
    const result = parseLocation(text)
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toContain(message)
  })
})

describe('formatLocation y googleMapsUrl', () => {
  it('escriben las coordenadas para el campo del formulario y para el enlace', () => {
    expect(formatLocation(concha)).toBe('43.31812, -1.98712')
    expect(googleMapsUrl(concha)).toBe('https://www.google.com/maps/search/?api=1&query=43.31812,-1.98712')
  })

  it('lo que escribe formatLocation lo vuelve a entender parseLocation', () => {
    expect(parseLocation(formatLocation(concha))).toEqual({ ok: true, location: concha })
  })
})
