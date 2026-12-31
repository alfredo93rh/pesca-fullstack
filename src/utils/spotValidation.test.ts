import { describe, expect, it } from 'vitest'
import { validateSpotForm } from './spotValidation'

const valid = { name: 'Espigón del puerto', type: 'espigon' as const, location: '43.36, -8.41', notes: '' }

describe('validateSpotForm', () => {
  it('con todo correcto devuelve los datos listos para la API', () => {
    expect(validateSpotForm({ ...valid, name: '  Espigón del puerto ' })).toEqual({
      errors: {},
      data: { name: 'Espigón del puerto', type: 'espigon', latitude: 43.36, longitude: -8.41, notes: '' },
    })
  })

  it('con el formulario vacío marca todos los campos obligatorios', () => {
    const { errors, data } = validateSpotForm({ name: '', type: '', location: '', notes: '' })
    expect(data).toBeNull()
    expect(errors).toEqual({
      name: 'Ponle un nombre a la zona.',
      type: 'Elige el tipo de sitio.',
      location: 'La ubicación es obligatoria.',
    })
  })

  it('usa los mismos límites de longitud que el backend', () => {
    expect(validateSpotForm({ ...valid, name: 'a'.repeat(61) }).errors.name).toContain('60')
    expect(validateSpotForm({ ...valid, notes: 'a'.repeat(501) }).errors.notes).toContain('500')
    expect(validateSpotForm({ ...valid, name: 'a'.repeat(60), notes: 'a'.repeat(500) }).data).not.toBeNull()
  })

  it('muestra el error de la ubicación que da parseLocation', () => {
    expect(validateSpotForm({ ...valid, location: '95, 10' }).errors.location).toContain('latitud')
  })
})
