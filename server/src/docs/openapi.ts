// Especificación OpenAPI 3.1 de la API (ver docs/api.md, apartado "Documentación interactiva").
// Describe cada endpoint, sus parámetros, el cuerpo de las peticiones y las respuestas,
// en un formato estándar que entienden herramientas como Swagger UI o Postman.
// Se sirve en GET /api/v1/openapi.json y la página interactiva está en /api/docs.
//
// IMPORTANTE: si cambia la API (un campo, un endpoint, un código de respuesta),
// hay que actualizar también este archivo. Los esquemas copian los tipos de server/src/types/.

// Ejemplo de zona que se repite en varias respuestas
const spotExample = {
  id: 'a1b2c3d4-0001-4000-8000-000000000001',
  name: 'Playa de la Concha',
  latitude: 43.318,
  longitude: -1.987,
  type: 'playa',
  waterType: 'mar',
  notes: 'Zona de ejemplo. Mejor con marea subiendo.',
  createdAt: '2026-12-30T12:00:00.000Z',
  updatedAt: '2026-12-30T12:00:00.000Z',
}

// Respuesta de error con su ejemplo
function errorResponse(description: string, code: string, message: string) {
  return {
    description,
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ApiError' },
        example: { error: { code, message } },
      },
    },
  }
}

// Parámetro {id} de la URL. Se escribe completo en cada ruta en lugar de con $ref a
// components.parameters: Swagger UI 5 no resuelve ese $ref cuando el parámetro va a nivel
// de ruta en OpenAPI 3.1 y lo mostraba como "any". La especificación era válida igualmente.
const spotIdParameter = {
  name: 'id',
  in: 'path',
  required: true,
  description: 'Identificador de la zona (UUID)',
  schema: { type: 'string' },
  example: 'a1b2c3d4-0001-4000-8000-000000000001',
}

const notFound = errorResponse('La zona no existe', 'NOT_FOUND', 'No existe ninguna zona con id no-existe')
const validationError = errorResponse(
  'Datos no válidos o JSON mal formado (códigos VALIDATION_ERROR o INVALID_JSON)',
  'VALIDATION_ERROR',
  'El nombre es obligatorio',
)

export const openApiDocument = {
  openapi: '3.1.0',
  info: {
    title: 'API de pesca-fullstack',
    version: '1.0.0',
    description:
      'API REST de la aplicación pesca-fullstack: gestiona las zonas de pesca y devuelve las condiciones del mar y del tiempo de cada una, a partir de los datos de Open-Meteo.\n\n' +
      '- Todas las respuestas son JSON. Los errores tienen siempre la forma `{ "error": { "code", "message" } }`.\n' +
      '- Las zonas se guardan en memoria: al reiniciarse el servidor vuelven las zonas de ejemplo.\n' +
      '- No hay autenticación: cualquiera puede leer y modificar las zonas.\n' +
      '- Los datos meteorológicos son orientativos y no sirven para navegar.',
  },
  servers: [{ url: '/api/v1', description: 'Este mismo servidor' }],
  tags: [
    { name: 'Estado', description: 'Comprobar que la API funciona' },
    { name: 'Zonas', description: 'Crear, ver, editar y borrar zonas de pesca' },
    { name: 'Condiciones', description: 'El mar y el tiempo en una zona' },
  ],
  paths: {
    '/health': {
      get: {
        tags: ['Estado'],
        summary: 'Comprueba que la API funciona',
        operationId: 'getHealth',
        responses: {
          '200': {
            description: 'La API funciona',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Health' },
                example: { status: 'ok', timestamp: '2026-12-30T12:00:00.000Z' },
              },
            },
          },
        },
      },
    },
    '/spots': {
      get: {
        tags: ['Zonas'],
        summary: 'Lista todas las zonas',
        operationId: 'getSpots',
        responses: {
          '200': {
            description: 'Lista de zonas',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/Spot' } },
                example: [spotExample],
              },
            },
          },
        },
      },
      post: {
        tags: ['Zonas'],
        summary: 'Crea una zona',
        description: 'Las coordenadas se redondean a 5 decimales (aproximadamente 1 metro). El servidor añade el `id`, `waterType` y las fechas.',
        operationId: 'createSpot',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateSpotInput' },
              example: { name: 'Puerto de prueba', latitude: 43.36, longitude: -8.41, type: 'espigon', notes: 'Mejor al amanecer' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Zona creada',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Spot' } } },
          },
          '400': validationError,
        },
      },
    },
    '/spots/{id}': {
      parameters: [spotIdParameter],
      get: {
        tags: ['Zonas'],
        summary: 'Devuelve una zona',
        operationId: 'getSpot',
        responses: {
          '200': {
            description: 'La zona',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Spot' }, example: spotExample } },
          },
          '404': notFound,
        },
      },
      patch: {
        tags: ['Zonas'],
        summary: 'Modifica una zona',
        description:
          'Solo se envían los campos que cambian, con las mismas reglas que al crear. Tiene que haber al menos uno. Para borrar las notas, enviar `"notes": ""`.',
        operationId: 'updateSpot',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateSpotInput' },
              example: { name: 'Concha (editada)' },
            },
          },
        },
        responses: {
          '200': {
            description: 'La zona ya modificada, con `updatedAt` actualizado',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Spot' } } },
          },
          '400': validationError,
          '404': notFound,
        },
      },
      delete: {
        tags: ['Zonas'],
        summary: 'Elimina una zona',
        operationId: 'deleteSpot',
        responses: {
          '204': { description: 'Zona eliminada. La respuesta no tiene contenido' },
          '404': notFound,
        },
      },
    },
    '/spots/{id}/conditions': {
      parameters: [spotIdParameter],
      get: {
        tags: ['Condiciones'],
        summary: 'Condiciones actuales, previsión de 24 horas, índice de pesca, marea y mejores horas',
        description:
          'Consulta a la vez la API meteorológica y la API marina de Open-Meteo con las coordenadas de la zona. ' +
          'Las horas (`time`) van en la hora local de la zona (`timezone`). Unidades: °C, hPa, km/h, grados, mm, m y s. ' +
          'Además calcula el amanecer y el atardecer y las mejores horas para pescar de las próximas 24 horas.',
        operationId: 'getSpotConditions',
        responses: {
          '200': {
            description: 'Condiciones de la zona',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/SpotConditions' } } },
          },
          '400': errorResponse(
            'La ubicación no tiene datos del mar: está en tierra o lejos de la costa',
            'NO_MARINE_DATA',
            'No hay datos marinos para esta ubicación. Comprueba que la zona está en la costa.',
          ),
          '404': notFound,
          '502': errorResponse(
            'Open-Meteo no responde en 8 segundos o devuelve un error',
            'UPSTREAM_ERROR',
            'No se ha podido conectar con el servicio meteorológico',
          ),
        },
      },
    },
  },
  components: {
    schemas: {
      Health: {
        type: 'object',
        required: ['status', 'timestamp'],
        properties: {
          status: { type: 'string', const: 'ok' },
          timestamp: { type: 'string', format: 'date-time' },
        },
      },
      SpotType: {
        type: 'string',
        enum: ['playa', 'espigon', 'roca'],
        description: 'Tipo de sitio',
      },
      Spot: {
        type: 'object',
        description: 'Zona de pesca',
        required: ['id', 'name', 'latitude', 'longitude', 'type', 'waterType', 'createdAt', 'updatedAt'],
        properties: {
          id: { type: 'string', description: 'UUID generado por el servidor' },
          name: { type: 'string', minLength: 1, maxLength: 60 },
          latitude: { type: 'number', minimum: -90, maximum: 90 },
          longitude: { type: 'number', minimum: -180, maximum: 180 },
          type: { $ref: '#/components/schemas/SpotType' },
          waterType: { type: 'string', enum: ['mar'], description: 'De momento siempre `mar` (futuro: `interior`)' },
          notes: { type: 'string', maxLength: 500 },
          userId: { type: 'string', description: 'Futuro: usuarios. Ahora no se usa' },
          isPublic: { type: 'boolean', description: 'Futuro: zonas compartidas. Ahora no se usa' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      CreateSpotInput: {
        type: 'object',
        description: 'Datos para crear una zona',
        required: ['name', 'latitude', 'longitude', 'type'],
        properties: {
          name: { type: 'string', minLength: 1, maxLength: 60, description: 'Se quitan los espacios del principio y del final' },
          latitude: { type: 'number', minimum: -90, maximum: 90 },
          longitude: { type: 'number', minimum: -180, maximum: 180 },
          type: { $ref: '#/components/schemas/SpotType' },
          notes: { type: 'string', maxLength: 500 },
        },
      },
      UpdateSpotInput: {
        type: 'object',
        description: 'Datos para modificar una zona: todos opcionales, pero al menos uno',
        minProperties: 1,
        properties: {
          name: { type: 'string', minLength: 1, maxLength: 60 },
          latitude: { type: 'number', minimum: -90, maximum: 90 },
          longitude: { type: 'number', minimum: -180, maximum: 180 },
          type: { $ref: '#/components/schemas/SpotType' },
          notes: { type: 'string', maxLength: 500, description: 'Con `""` se borran las notas' },
        },
      },
      MarineConditions: {
        type: 'object',
        required: ['waveHeight', 'wavePeriod', 'waveDirection', 'seaTemperature'],
        properties: {
          waveHeight: { type: 'number', description: 'Altura de ola, en m' },
          wavePeriod: { type: 'number', description: 'Periodo de ola, en s' },
          waveDirection: { type: 'number', description: 'De dónde vienen las olas, en grados (0 = norte)' },
          seaTemperature: { type: 'number', description: 'Temperatura del agua, en °C' },
        },
      },
      ConditionsSnapshot: {
        type: 'object',
        description: 'Condiciones en una hora concreta',
        required: ['time', 'airTemperature', 'pressure', 'windSpeed', 'windGusts', 'windDirection', 'precipitation'],
        properties: {
          time: { type: 'string', description: 'Hora local de la zona, sin zona horaria (por ejemplo `2026-12-30T21:00`)' },
          airTemperature: { type: 'number', description: '°C' },
          pressure: { type: 'number', description: 'hPa, a nivel del mar' },
          windSpeed: { type: 'number', description: 'Viento constante, en km/h' },
          windGusts: { type: 'number', description: 'Rachas, en km/h' },
          windDirection: { type: 'number', description: 'De dónde viene el viento, en grados' },
          precipitation: { type: 'number', description: 'mm' },
          marine: { $ref: '#/components/schemas/MarineConditions' },
        },
      },
      CurrentConditions: {
        description: 'Condiciones de la hora actual, con la tendencia de la presión',
        allOf: [
          { $ref: '#/components/schemas/ConditionsSnapshot' },
          {
            type: 'object',
            required: ['pressureTrend', 'pressureChange3h'],
            properties: {
              pressureTrend: { type: 'string', enum: ['sube', 'baja', 'estable'] },
              pressureChange3h: { type: 'number', description: 'hPa de diferencia respecto a hace 3 horas' },
            },
          },
        ],
      },
      FishingIndex: {
        type: 'object',
        description: 'Índice de pesca orientativo',
        required: ['level', 'reasons', 'warnings'],
        properties: {
          level: { type: 'string', enum: ['buena', 'regular', 'mala'] },
          reasons: { type: 'array', items: { type: 'string' }, description: 'Un motivo por cada factor' },
          warnings: { type: 'array', items: { type: 'string' }, description: 'Avisos a destacar. Puede estar vacío' },
        },
      },
      TideEvent: {
        type: 'object',
        required: ['type', 'time', 'height', 'change'],
        properties: {
          type: { type: 'string', enum: ['pleamar', 'bajamar'] },
          time: { type: 'string', description: 'Hora local de la zona, aproximada a 5 minutos' },
          height: { type: 'number', description: 'm respecto al nivel medio del mar (no al cero de las tablas oficiales)' },
          change: { type: 'number', description: 'm que sube (pleamar) o baja (bajamar) el agua desde la marea anterior' },
        },
      },
      TideInfo: {
        type: 'object',
        description: 'Marea orientativa. No sirve para navegar',
        required: ['state', 'height', 'events', 'range', 'significant'],
        properties: {
          state: { type: 'string', enum: ['subiendo', 'bajando', 'pleamar', 'bajamar'] },
          height: { type: 'number', description: 'Nivel actual, en m respecto al nivel medio del mar' },
          events: { type: 'array', items: { $ref: '#/components/schemas/TideEvent' }, description: 'Próximas pleamares y bajamares' },
          range: { type: 'number', description: 'm entre el nivel más alto y el más bajo de las próximas 24 horas' },
          significant: { type: 'boolean', description: '`false` si la marea apenas se nota (menos de 30 cm)' },
        },
      },
      Daylight: {
        type: 'object',
        description: 'Amanecer y atardecer de un día, calculados con la ecuación del amanecer',
        required: ['date', 'sunrise', 'sunset'],
        properties: {
          date: { type: 'string', description: 'Día, por ejemplo `2026-07-15`' },
          sunrise: { type: 'string', description: 'Hora local del amanecer, aproximada al minuto' },
          sunset: { type: 'string', description: 'Hora local del atardecer, aproximada al minuto' },
        },
      },
      BestHoursWindow: {
        type: 'object',
        description: 'Franja de horas seguidas buenas para pescar',
        required: ['start', 'end', 'rating', 'score', 'reasons'],
        properties: {
          start: { type: 'string', description: 'Primera hora de la franja (hora local)' },
          end: { type: 'string', description: 'Cuándo termina: la última hora más una (hora local)' },
          rating: { type: 'string', enum: ['muy buena', 'buena', 'aceptable'] },
          score: { type: 'number', minimum: 0, maximum: 5, description: 'Puntuación de la mejor hora de la franja' },
          reasons: {
            type: 'array',
            items: { type: 'string' },
            description: 'Qué la hace buena: `Mar y viento tranquilos`, `Marea subiendo`, `Amanecer`, `Atardecer`, `Presión bajando suavemente`…',
          },
        },
      },
      BestHours: {
        type: 'object',
        description:
          'Mejores horas para pescar en las próximas 24 horas. Cada hora se puntúa de 0 a 5 (mar y viento, marea subiendo, amanecer o atardecer y presión) y las horas seguidas buenas se juntan en franjas. Orientativo',
        required: ['windows', 'maxScore'],
        properties: {
          windows: {
            type: 'array',
            maxItems: 3,
            items: { $ref: '#/components/schemas/BestHoursWindow' },
            description: 'Como mucho 3 franjas, por orden de hora. Vacío si el mar o el viento están mal todo el día',
          },
          maxScore: { type: 'number', const: 5 },
        },
      },
      SpotConditions: {
        type: 'object',
        required: ['spotId', 'generatedAt', 'timezone', 'current', 'hourly', 'fishingIndex', 'bestHours', 'daylight', 'source'],
        properties: {
          spotId: { type: 'string' },
          generatedAt: { type: 'string', format: 'date-time', description: 'Cuándo se hizo la consulta (UTC)' },
          timezone: { type: 'string', description: 'Zona horaria de la ubicación, por ejemplo `Europe/Madrid`' },
          current: { $ref: '#/components/schemas/CurrentConditions' },
          hourly: {
            type: 'array',
            items: { $ref: '#/components/schemas/ConditionsSnapshot' },
            description: 'Próximas 24 horas (la primera es la actual)',
          },
          fishingIndex: { $ref: '#/components/schemas/FishingIndex' },
          tide: { $ref: '#/components/schemas/TideInfo' },
          bestHours: { $ref: '#/components/schemas/BestHours' },
          daylight: {
            type: 'array',
            items: { $ref: '#/components/schemas/Daylight' },
            description: 'Amanecer y atardecer de los días de la previsión (hoy y mañana). Vacío si ese día no sale o no se pone el sol (zonas polares)',
          },
          source: { type: 'string', const: 'open-meteo' },
        },
      },
      ApiError: {
        type: 'object',
        description: 'Formato común de todos los errores',
        required: ['error'],
        properties: {
          error: {
            type: 'object',
            required: ['code', 'message'],
            properties: {
              code: {
                type: 'string',
                description: 'VALIDATION_ERROR, INVALID_JSON, NO_MARINE_DATA, NOT_FOUND, INTERNAL_ERROR o UPSTREAM_ERROR',
              },
              message: { type: 'string', description: 'Mensaje para mostrar al usuario' },
            },
          },
        },
      },
    },
  },
}
