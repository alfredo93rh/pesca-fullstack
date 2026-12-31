import { describe, expect, it } from 'vitest'
import { HttpError } from '../utils/HttpError.js'
import { validateCreateSpot, validateUpdateSpot } from './spot.validator.js'

// Validación en la frontera de red: lo que llega del cliente nunca es de fiar.
// Cada error tiene que ser un HttpError 400 con un mensaje que se entienda.

const valid = { name: 'Espigón del puerto', latitude: 43.36, longitude: -8.41, type: 'espigon' }

// Ejecuta la validación y devuelve el error que lanza (o falla si no lanza ninguno)
function errorOf(fn: () => unknown): HttpError {
  try {
    fn()
  } catch (error) {
    expect(error).toBeInstanceOf(HttpError)
    return error as HttpError
  }
  throw new Error('Se esperaba un error de validación')
}

describe('validateCreateSpot', () => {
  it('acepta una zona correcta y quita los espacios del nombre', () => {
    expect(validateCreateSpot({ ...valid, name: '  Espigón del puerto  ' })).toEqual(valid)
  })

  it('redondea las coordenadas a 5 decimales (más o menos 1 metro)', () => {
    const input = validateCreateSpot({ ...valid, latitude: 43.3181234, longitude: -1.9871266 })
    expect(input.latitude).toBe(43.31812)
    expect(input.longitude).toBe(-1.98713)
  })

  it('guarda las notas sin espacios sobrantes y las ignora si están vacías', () => {
    expect(validateCreateSpot({ ...valid, notes: '  Mejor al amanecer ' }).notes).toBe('Mejor al amanecer')
    expect(validateCreateSpot({ ...valid, notes: '   ' })).not.toHaveProperty('notes')
    expect(validateCreateSpot({ ...valid, notes: null })).not.toHaveProperty('notes')
  })

  it('no copia campos que no son de la zona (asignación masiva)', () => {
    // Si el cliente envía id, fechas o userId, se descartan: los pone el servidor
    const input = validateCreateSpot({
      ...valid,
      id: 'id-inventado',
      createdAt: '2000-01-01T00:00:00.000Z',
      userId: 'otro-usuario',
      isPublic: true,
      waterType: 'interior',
    })
    expect(input).toEqual(valid)
  })

  it.each([
    ['falta el nombre', { ...valid, name: undefined }, 'El nombre es obligatorio'],
    ['el nombre está vacío', { ...valid, name: '   ' }, 'El nombre es obligatorio'],
    ['el nombre no es texto', { ...valid, name: 42 }, 'El nombre es obligatorio'],
    ['el nombre es demasiado largo', { ...valid, name: 'a'.repeat(61) }, 'más de 60 caracteres'],
    ['la latitud es texto', { ...valid, latitude: '43.36' }, 'La latitud debe ser un número'],
    ['la latitud no es finita', { ...valid, latitude: Number.POSITIVE_INFINITY }, 'La latitud debe ser un número'],
    ['la latitud se sale del rango', { ...valid, latitude: 91 }, 'entre -90 y 90'],
    ['la longitud se sale del rango', { ...valid, longitude: -181 }, 'entre -180 y 180'],
    ['el tipo no existe', { ...valid, type: 'rio' }, 'El tipo de zona debe ser uno de'],
    ['las notas no son texto', { ...valid, notes: ['a'] }, 'Las notas deben ser texto'],
    ['las notas son demasiado largas', { ...valid, notes: 'a'.repeat(501) }, 'más de 500 caracteres'],
  ])('devuelve 400 si %s', (_case, body, message) => {
    const error = errorOf(() => validateCreateSpot(body))
    expect(error.status).toBe(400)
    expect(error.code).toBe('VALIDATION_ERROR')
    expect(error.message).toContain(message)
  })

  it.each([null, 'texto', 42, [valid]])('devuelve 400 si el cuerpo no es un objeto (%j)', (body) => {
    expect(errorOf(() => validateCreateSpot(body)).message).toBe('El cuerpo de la petición debe ser un objeto JSON')
  })

  it('trata los textos de ataque como texto normal', () => {
    // No hay base de datos, pero estos textos tienen que guardarse tal cual, sin romper nada
    const name = "' OR 1=1 --"
    const notes = '<script>alert(1)</script>'
    expect(validateCreateSpot({ ...valid, name, notes })).toMatchObject({ name, notes })
  })
})

describe('validateUpdateSpot', () => {
  it('acepta solo los campos que vienen', () => {
    expect(validateUpdateSpot({ name: ' Nuevo nombre ' })).toEqual({ name: 'Nuevo nombre' })
    expect(validateUpdateSpot({ latitude: 40.123456 })).toEqual({ latitude: 40.12346 })
  })

  it('con notas vacías las borra ("")', () => {
    expect(validateUpdateSpot({ notes: '' })).toEqual({ notes: '' })
  })

  it('devuelve 400 si no viene ningún campo', () => {
    expect(errorOf(() => validateUpdateSpot({})).message).toBe('Debes enviar al menos un campo para modificar')
    // Los campos desconocidos no cuentan
    expect(errorOf(() => validateUpdateSpot({ id: 'x', createdAt: 'y' })).status).toBe(400)
  })

  it('valida cada campo con las mismas reglas que al crear', () => {
    expect(errorOf(() => validateUpdateSpot({ name: '' })).message).toBe('El nombre es obligatorio')
    expect(errorOf(() => validateUpdateSpot({ type: 'rio' })).status).toBe(400)
    expect(errorOf(() => validateUpdateSpot({ longitude: 200 })).status).toBe(400)
  })
})
