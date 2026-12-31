import request from 'supertest'
import type { Express } from 'express'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { allKeys, documentedProperties, expectMatchesSchema } from './test/contract.js'
import {
  NOW,
  forecastResponse,
  inlandMarineResponse,
  mockOpenMeteo,
  mockOpenMeteoError,
} from './test/openMeteo.js'

// Tests de la API completa por HTTP, como la usaría el frontend o Postman.
// supertest arranca la app de Express en memoria (sin abrir ningún puerto) y le hace
// peticiones reales: pasan por las rutas, los controladores, los services y el middleware
// de errores.
//
// Son la red de seguridad para el proyecto 6: cuando el repositorio en memoria se cambie
// por PostgreSQL, estos tests tienen que seguir pasando sin tocarlos. Si alguno falla,
// la migración ha cambiado algo que el frontend notaría.

let app: Express

const SEED_ID = 'a1b2c3d4-0001-4000-8000-000000000001'
const newSpot = { name: 'Puerto de prueba', latitude: 43.36, longitude: -8.41, type: 'espigon' }

beforeEach(async () => {
  // Cada test empieza con la app recién cargada (y las 3 zonas de ejemplo),
  // para que lo que crea o borra un test no afecte a los demás
  vi.resetModules()
  ;({ app } = await import('./app.js'))
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('GET /api/v1/health', () => {
  it('responde 200 con el estado', async () => {
    const res = await request(app).get('/api/v1/health')
    expect(res.status).toBe(200)
    expect(res.body.status).toBe('ok')
    expectMatchesSchema(res.body, 'Health')
  })
})

describe('Zonas: /api/v1/spots', () => {
  it('GET lista las 3 zonas de ejemplo', async () => {
    const res = await request(app).get('/api/v1/spots')
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toContain('application/json')
    expect(res.body).toHaveLength(3)
    expectMatchesSchema(res.body, 'Spot', { isArray: true })
  })

  it('GET /:id devuelve una zona', async () => {
    const res = await request(app).get(`/api/v1/spots/${SEED_ID}`)
    expect(res.status).toBe(200)
    expect(res.body.name).toBe('Playa de la Concha')
    expectMatchesSchema(res.body, 'Spot')
  })

  it('GET /:id de una zona que no existe responde 404 con el formato de error común', async () => {
    const res = await request(app).get('/api/v1/spots/no-existe')
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: { code: 'NOT_FOUND', message: 'No existe ninguna zona con id no-existe' } })
    expectMatchesSchema(res.body, 'ApiError')
  })

  it('POST crea una zona (201), le pone id, tipo de agua y fechas, y aparece en la lista', async () => {
    const res = await request(app).post('/api/v1/spots').send({ ...newSpot, name: '  Puerto de prueba ' })
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ ...newSpot, waterType: 'mar' })
    expect(res.body.id).toMatch(/^[0-9a-f-]{36}$/)
    expect(res.body.createdAt).toBe(res.body.updatedAt)
    expectMatchesSchema(res.body, 'Spot')

    const list = await request(app).get('/api/v1/spots')
    expect(list.body).toHaveLength(4)
    expect(list.body.map((spot: { id: string }) => spot.id)).toContain(res.body.id)
  })

  it('POST ignora los campos que pone el servidor (asignación masiva)', async () => {
    const res = await request(app)
      .post('/api/v1/spots')
      .send({ ...newSpot, id: 'mi-id', createdAt: '2000-01-01T00:00:00.000Z', userId: 'otro', waterType: 'interior' })
    expect(res.status).toBe(201)
    expect(res.body.id).not.toBe('mi-id')
    expect(res.body.createdAt).not.toBe('2000-01-01T00:00:00.000Z')
    expect(res.body.waterType).toBe('mar')
    expect(res.body).not.toHaveProperty('userId')
  })

  it.each([
    ['sin nombre', { ...newSpot, name: '' }],
    ['latitud fuera de rango', { ...newSpot, latitude: 95 }],
    ['coordenadas como texto', { ...newSpot, latitude: '43.36' }],
    ['tipo que no existe', { ...newSpot, type: 'rio' }],
    ['un array en lugar de un objeto', [newSpot]],
  ])('POST %s responde 400 VALIDATION_ERROR y no crea nada', async (_case, body) => {
    const res = await request(app).post('/api/v1/spots').send(body)
    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('VALIDATION_ERROR')
    expectMatchesSchema(res.body, 'ApiError')
    expect((await request(app).get('/api/v1/spots')).body).toHaveLength(3)
  })

  it('POST con un JSON mal formado responde 400 INVALID_JSON, sin detalles internos', async () => {
    const res = await request(app)
      .post('/api/v1/spots')
      .set('Content-Type', 'application/json')
      .send('{"name": "roto",')
    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: { code: 'INVALID_JSON', message: 'El cuerpo de la petición no es un JSON válido' } })
  })

  it('PATCH modifica solo los campos enviados y actualiza updatedAt', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2027-01-01T10:00:00Z'))
    const res = await request(app).patch(`/api/v1/spots/${SEED_ID}`).send({ name: 'Concha (editada)' })
    expect(res.status).toBe(200)
    expect(res.body.name).toBe('Concha (editada)')
    expect(res.body.type).toBe('playa') // No ha cambiado
    expect(res.body.updatedAt).toBe('2027-01-01T10:00:00.000Z')
    expectMatchesSchema(res.body, 'Spot')
  })

  it('PATCH con notas vacías las borra', async () => {
    const res = await request(app).patch(`/api/v1/spots/${SEED_ID}`).send({ notes: '' })
    expect(res.status).toBe(200)
    expect(res.body.notes ?? '').toBe('')
  })

  it('PATCH sin campos responde 400 y de una zona que no existe, 404', async () => {
    expect((await request(app).patch(`/api/v1/spots/${SEED_ID}`).send({})).status).toBe(400)
    expect((await request(app).patch('/api/v1/spots/no-existe').send({ name: 'x' })).status).toBe(404)
  })

  it('DELETE borra la zona (204, sin contenido) y después ya no existe', async () => {
    const res = await request(app).delete(`/api/v1/spots/${SEED_ID}`)
    expect(res.status).toBe(204)
    expect(res.text).toBe('')
    expect((await request(app).get(`/api/v1/spots/${SEED_ID}`)).status).toBe(404)
    expect((await request(app).delete(`/api/v1/spots/${SEED_ID}`)).status).toBe(404)
  })

  it('un id con caracteres raros (path traversal) solo da 404', async () => {
    const res = await request(app).get('/api/v1/spots/..%2F..%2Fetc%2Fpasswd')
    expect(res.status).toBe(404)
    expect(res.body.error.code).toBe('NOT_FOUND')
  })
})

describe('Condiciones: GET /api/v1/spots/:id/conditions', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(NOW)
  })

  it('devuelve las condiciones, el índice de pesca y la marea con el formato documentado', async () => {
    mockOpenMeteo()
    const res = await request(app).get(`/api/v1/spots/${SEED_ID}/conditions`)
    expect(res.status).toBe(200)
    expect(res.body.spotId).toBe(SEED_ID)
    expect(res.body.source).toBe('open-meteo')
    expect(res.body.hourly).toHaveLength(24)
    expect(res.body.tide).toBeDefined()
    expectMatchesSchema(res.body, 'SpotConditions')
  })

  it('incluye el amanecer y el atardecer de hoy y de mañana y las mejores horas', async () => {
    mockOpenMeteo()
    const res = await request(app).get(`/api/v1/spots/${SEED_ID}/conditions`)
    // Playa de la Concha (Donostia) el 15/07/2026: amanecer hacia las 06:40 y atardecer hacia las 21:46
    expect(res.body.daylight.map((day: { date: string }) => day.date)).toEqual(['2026-07-15', '2026-07-16'])
    expect(res.body.daylight[0].sunrise).toMatch(/^2026-07-15T06:(3|4)\d$/)
    expect(res.body.daylight[0].sunset).toMatch(/^2026-07-15T21:(4|5)\d$/)
    // Con el mar tranquilo de los datos de prueba hay franjas buenas, y ninguna antes de la hora actual
    expect(res.body.bestHours.windows.length).toBeGreaterThan(0)
    for (const window of res.body.bestHours.windows) expect(window.start >= res.body.current.time).toBe(true)
  })

  it('no devuelve ningún campo que no esté en la documentación OpenAPI', async () => {
    mockOpenMeteo()
    const res = await request(app).get(`/api/v1/spots/${SEED_ID}/conditions`)
    const documented = documentedProperties('SpotConditions')
    const undocumented = allKeys(res.body).filter((key) => !documented.includes(key))
    expect(undocumented).toEqual([])
  })

  it('de una zona que no existe responde 404 sin llamar a Open-Meteo', async () => {
    const fetchMock = mockOpenMeteo()
    const res = await request(app).get('/api/v1/spots/no-existe/conditions')
    expect(res.status).toBe(404)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('si la zona está en tierra responde 400 NO_MARINE_DATA', async () => {
    mockOpenMeteo(forecastResponse(), inlandMarineResponse())
    const res = await request(app).get(`/api/v1/spots/${SEED_ID}/conditions`)
    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('NO_MARINE_DATA')
  })

  it('si Open-Meteo está caído responde 502 UPSTREAM_ERROR', async () => {
    mockOpenMeteoError(503)
    const res = await request(app).get(`/api/v1/spots/${SEED_ID}/conditions`)
    expect(res.status).toBe(502)
    expect(res.body.error.code).toBe('UPSTREAM_ERROR')
    expectMatchesSchema(res.body, 'ApiError')
  })
})

describe('Rutas, documentación y cabeceras', () => {
  it('una ruta de la API que no existe responde 404 con el método y la ruta, sin los parámetros', async () => {
    const res = await request(app).get('/api/v1/no-existe?token=secreto')
    expect(res.status).toBe(404)
    expect(res.body.error.message).toBe('La ruta GET /api/v1/no-existe no existe')
  })

  it('un método que no existe en una ruta también responde 404', async () => {
    expect((await request(app).put(`/api/v1/spots/${SEED_ID}`).send(newSpot)).status).toBe(404)
  })

  it('no envía la cabecera X-Powered-By', async () => {
    const res = await request(app).get('/api/v1/health')
    expect(res.headers['x-powered-by']).toBeUndefined()
  })

  it('sirve la especificación OpenAPI y la página de Swagger UI', async () => {
    const spec = await request(app).get('/api/v1/openapi.json')
    expect(spec.status).toBe(200)
    expect(spec.body.openapi).toBe('3.1.0')

    const docs = await request(app).get('/api/docs')
    expect(docs.status).toBe(200)
    expect(docs.headers['content-type']).toContain('text/html')
    expect(docs.text).toContain('integrity="sha384-') // Swagger UI se carga con SRI
  })
})
