# Capa de red del frontend y contrato de tipos

En este documento explico cómo se comunica el frontend (React) con el backend (Express): el cliente de API tipado, los tipos compartidos y cómo se gestionan los estados de red en la interfaz.

## 1. Idea general

```mermaid
flowchart LR
    C["Componentes y páginas"] -- "leer datos" --> H["Custom hooks<br/>(useSpots, useSpot, useSpotConditions)"]
    C -- "crear, editar, borrar" --> A
    H --> A["src/api/client.ts"]
    A -- "fetch /api/v1/..." --> B["Backend Express"]
    T["Tipos compartidos<br/>server/src/types"] -. "importados por" .-> A
    T -. "importados por" .-> B
```

- Los **componentes nunca usan `fetch` directamente**. Para **leer** datos usan los custom hooks, que piden al cliente de API y gestionan los tres estados de red. Para **crear, editar o borrar** (cuando el usuario pulsa un botón), las páginas llaman directamente al cliente: `api.createSpot`, `api.updateSpot` y `api.deleteSpot`.
- **`src/api/client.ts` es el único sitio del frontend que hace peticiones HTTP.** Si cambia algo de la API (la URL base, una cabecera, el formato de los errores…), solo se toca este archivo.
- **Frontend y backend usan los mismos tipos**, así que los datos que viajan entre los dos siempre tienen la forma esperada.

## 2. Contrato de tipos compartido

Los tipos de los datos de la API (`Spot`, `SpotConditions`, `ApiError`…) están definidos **una sola vez**, en `server/src/types/`. El frontend no los copia, sino que los importa desde `src/types/index.ts`:

```ts
// src/types/index.ts
export type { Spot, CreateSpotInput, UpdateSpotInput, SpotType } from '../../server/src/types/spot'
export type { SpotConditions, FishingIndex /* … */ } from '../../server/src/types/conditions'
export type { ApiError } from '../../server/src/types/api'
```

Ventajas:

- **Una única fuente de verdad del contrato.** No puede pasar que el backend devuelva un campo con un nombre y el frontend lo espere con otro.
- **Si el contrato cambia, TypeScript avisa.** Por ejemplo, si en el backend se renombra `windGusts`, el frontend deja de compilar y señala cada sitio que hay que adaptar.
- **No se mete código del servidor en el frontend:** solo se importan tipos (`export type`), y los tipos desaparecen al compilar a JavaScript. Lo he comprobado: el código final del frontend no contiene nada del servidor.

Los componentes importan siempre desde `src/types`:

```ts
import type { Spot } from '../types'
```

## 3. El cliente de API (`src/api/client.ts`)

### 3.1 URL base

```ts
const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api/v1'
```

- Por defecto es `/api/v1`, una ruta relativa: la API está en la misma dirección que la web.
  - **En desarrollo**, el proxy de Vite reenvía `/api` al servidor Express (puerto 3000).
  - **En producción (Vercel)**, frontend y API se sirven desde el mismo dominio.
- Si algún día la API estuviera en otro sitio, basta con definir la variable de entorno `VITE_API_URL` en el `.env`. En Vite, solo las variables que empiezan por `VITE_` llegan al navegador; por eso **nunca debe ponerse una clave secreta en una variable `VITE_`**.

### 3.2 La función genérica `request<T>()`

Todas las peticiones pasan por ella. La `<T>` es un **genérico**: quien la llama indica qué tipo de dato espera recibir, y la función lo devuelve con ese tipo.

```ts
async function request<T>(path: string, options: RequestInit = {}): Promise<T>
```

Qué hace:

1. Llama a `fetch` con la URL base, la ruta y la cabecera `Content-Type: application/json`.
2. Si no puede conectar con el servidor → lanza un `ApiClientError` con `status: 0` y código `NETWORK_ERROR`.
3. Si la respuesta es `204` (sin contenido, por ejemplo al borrar) → devuelve `undefined`.
4. Si la respuesta es un error (`4xx` o `5xx`) → lee el JSON de error de la API y lanza un `ApiClientError` con su código y su mensaje.
   - Si el error `5xx` no tiene el formato de la API, es que no ha respondido nuestro servidor sino algo intermedio (por ejemplo, el proxy de Vite con el backend apagado). Entonces lanza el código `SERVER_UNAVAILABLE` con el mensaje *"El servidor no está disponible en este momento…"*.
5. Si todo va bien → devuelve el JSON con el tipo `T`.

### 3.3 Funciones disponibles

Hay una función por endpoint (ver [api.md](api.md)):

| Función | Petición | Devuelve |
|---|---|---|
| `api.getSpots()` | `GET /spots` | `Promise<Spot[]>` |
| `api.getSpot(id)` | `GET /spots/:id` | `Promise<Spot>` |
| `api.createSpot(input)` | `POST /spots` | `Promise<Spot>` |
| `api.updateSpot(id, input)` | `PATCH /spots/:id` | `Promise<Spot>` |
| `api.deleteSpot(id)` | `DELETE /spots/:id` | `Promise<void>` |
| `api.getSpotConditions(id)` | `GET /spots/:id/conditions` | `Promise<SpotConditions>` |

Ejemplo de uso:

```ts
import { api } from '../api/client'

const spots = await api.getSpots() // TypeScript sabe que es Spot[]
spots[0].name                      // autocompletado en VS Code
spots[0].nombre                    // error: la propiedad no existe en Spot
```

Los `id` se pasan por `encodeURIComponent` para que un carácter raro no pueda romper la URL.

### 3.4 Errores: `ApiClientError`

Cuando una petición falla, el cliente lanza siempre el mismo tipo de error:

```ts
class ApiClientError extends Error {
  status: number  // código HTTP (0 si no hay conexión)
  code: string    // código de la API: 'VALIDATION_ERROR', 'NOT_FOUND', 'NO_MARINE_DATA'…
  message: string // mensaje legible, listo para mostrar al usuario
}
```

Así la interfaz puede reaccionar según el tipo de error:

```ts
try {
  await api.createSpot(datos)
} catch (err) {
  if (err instanceof ApiClientError && err.code === 'VALIDATION_ERROR') {
    // mostrar err.message junto al formulario
  }
}
```

## 4. Los tres estados de red en la interfaz

Cada vez que la interfaz pide datos a la API, la pantalla puede estar en uno de estos tres estados:

| Estado | Qué ve el usuario |
|---|---|
| **Cargando** (`loading`) | Un indicador de carga mientras llega la respuesta |
| **Éxito** (`data`) | Los datos |
| **Error** (`error`) | El mensaje de error y un botón para **reintentar** |

Esta lógica está en el custom hook genérico `useApi`, sobre el que funcionan `useSpots`, `useSpot` y `useSpotConditions`. Así no se repite en cada página (explicado en [hooks.md](hooks.md)). Se ve en:

- **Mis zonas:** "Cargando zonas…", la lista, o el error con Reintentar.
- **Detalle de una zona:** la zona y, por separado, sus condiciones. Si Open-Meteo falla, la zona se sigue viendo y solo el bloque de condiciones muestra el error con Reintentar.
- Un caso especial: si la ubicación no tiene datos del mar (`NO_MARINE_DATA`), no se ofrece Reintentar, porque daría el mismo resultado, sino **Corregir la ubicación**. Para distinguirlo, `useApi` devuelve también el código del error (`errorCode`).

Las pruebas de estos estados (incluido simular que la API o Open-Meteo no responden) están en [testing.md](testing.md).

## 5. La API como única fuente de verdad

- Las **zonas de pesca** viven en el backend. El frontend **no las guarda en `localStorage`**: siempre las pide a la API. Después de crear, editar o borrar una zona, la app cambia de página y la nueva página vuelve a pedir los datos actualizados.
- Solo se guardan en el navegador las **preferencias** del usuario (unidades y tema), que no se envían al servidor.

Así no puede haber dos versiones distintas de los mismos datos, una en el navegador y otra en el servidor.

## 6. Pruebas realizadas

He probado el cliente contra la API en local:

| Prueba | Resultado |
|---|---|
| `getSpots()` | Devuelve las 3 zonas de ejemplo |
| `createSpot()`, `updateSpot()` y `deleteSpot()` | Crean, modifican y borran correctamente |
| `getSpot('no-existe')` | Lanza `ApiClientError` con `status 404` y código `NOT_FOUND` |
| `createSpot()` con nombre vacío | Lanza `ApiClientError` con `status 400`, código `VALIDATION_ERROR` y mensaje "El nombre es obligatorio" |
| Sin conexión con el servidor | Lanza `ApiClientError` con `status 0` y código `NETWORK_ERROR` |
| Backend apagado y frontend arrancado (`npm run dev:web`) | El proxy de Vite responde `500` sin el formato de la API: se muestra "El servidor no está disponible en este momento…" (`SERVER_UNAVAILABLE`) |
