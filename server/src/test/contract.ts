import { Ajv2020 } from 'ajv/dist/2020.js'
import { expect } from 'vitest'
import { openApiDocument } from '../docs/openapi.js'

// Comprueba que una respuesta real de la API cumple el esquema que dice la documentación
// OpenAPI (server/src/docs/openapi.ts). Así, si alguien cambia la API y se olvida de
// actualizar la documentación (o al revés), los tests fallan.
//
// Ajv es una librería que valida datos contra esquemas JSON Schema, el mismo formato
// que usan los esquemas de OpenAPI 3.1.
const ajv = new Ajv2020({ strict: false, allErrors: true })
ajv.addFormat('date-time', (value: string) => !Number.isNaN(Date.parse(value)))

// La especificación entera se registra con un nombre, para que funcionen
// las referencias del tipo "#/components/schemas/Spot"
ajv.addSchema({ $id: 'openapi.json', components: openApiDocument.components })

// Valida "data" contra un esquema de components.schemas (o una lista de ellos con isArray)
export function expectMatchesSchema(data: unknown, schemaName: string, { isArray = false } = {}) {
  const ref = { $ref: `openapi.json#/components/schemas/${schemaName}` }
  const validate = ajv.compile(isArray ? { type: 'array', items: ref } : ref)
  const valid = validate(data)
  expect(validate.errors ?? [], `La respuesta no cumple el esquema ${schemaName}`).toEqual([])
  expect(valid).toBe(true)
}

// Los nombres de todos los campos (también los anidados) que aparecen en el esquema,
// para comprobar que la API no devuelve nada que la documentación no explique
export function documentedProperties(schemaName: string): string[] {
  const schemas = openApiDocument.components.schemas as Record<string, unknown>
  const names = new Set<string>()
  const visit = (node: unknown) => {
    if (!node || typeof node !== 'object') return
    const object = node as Record<string, unknown>
    if (typeof object.$ref === 'string') {
      const name = object.$ref.split('/').pop()!
      if (!visited.has(name)) {
        visited.add(name)
        visit(schemas[name])
      }
    }
    if (object.properties && typeof object.properties === 'object') {
      for (const [key, child] of Object.entries(object.properties)) {
        names.add(key)
        visit(child)
      }
    }
    for (const key of ['items', 'allOf']) {
      const child = object[key]
      if (Array.isArray(child)) child.forEach(visit)
      else visit(child)
    }
  }
  const visited = new Set<string>([schemaName])
  visit(schemas[schemaName])
  return [...names]
}

// Todas las claves de un objeto JSON, también las de dentro
export function allKeys(data: unknown): string[] {
  const keys = new Set<string>()
  const visit = (node: unknown) => {
    if (Array.isArray(node)) node.forEach(visit)
    else if (node && typeof node === 'object') {
      for (const [key, value] of Object.entries(node)) {
        keys.add(key)
        visit(value)
      }
    }
  }
  visit(data)
  return [...keys]
}
