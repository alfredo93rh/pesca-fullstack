# Documentación de la API

API REST del backend (Express). Gestiona las zonas de pesca y devuelve las condiciones meteorológicas de cada una a partir de los datos de [Open-Meteo](https://open-meteo.com/).

## Información general

| | |
|---|---|
| **URL base en local** | `http://localhost:3000/api/v1` (desde el frontend, `/api/v1` gracias al proxy de Vite) |
| **URL base en producción** | `https://pesca-fullstack.vercel.app/api/v1` |
| **Formato** | JSON en peticiones y respuestas (`Content-Type: application/json`) |
| **Versión** | `v1`, incluida en la URL |
| **Autenticación** | No tiene (mejora futura: usuarios) |
| **Cabecera `X-Powered-By`** | Desactivada: la API no dice que usa Express. Ver [Cabeceras de seguridad](#cabeceras-de-seguridad) |
| **Cabeceras de seguridad** | `X-Content-Type-Options`, `X-Frame-Options` y `Referrer-Policy`, añadidas por Vercel (`vercel.json`). Ver [Cabeceras de seguridad](#cabeceras-de-seguridad) |
| **Documentación interactiva** | [`/api/docs`](https://pesca-fullstack.vercel.app/api/docs) (Swagger UI) y la especificación en [`/api/v1/openapi.json`](https://pesca-fullstack.vercel.app/api/v1/openapi.json). Ver [más abajo](#documentación-interactiva-con-swagger-bonus) |

### Resumen de endpoints

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | [`/health`](#get-health) | Comprueba que la API funciona |
| `GET` | [`/spots`](#get-spots) | Lista todas las zonas |
| `GET` | [`/spots/:id`](#get-spotsid) | Devuelve una zona |
| `POST` | [`/spots`](#post-spots) | Crea una zona |
| `PATCH` | [`/spots/:id`](#patch-spotsid) | Modifica una zona |
| `DELETE` | [`/spots/:id`](#delete-spotsid) | Elimina una zona |
| `GET` | [`/spots/:id/conditions`](#get-spotsidconditions) | Condiciones actuales, previsión por horas e índice de pesca |

### Formato de los errores

Todas las respuestas de error tienen la misma forma:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "La latitud debe estar entre -90 y 90"
  }
}
```

| Código HTTP | `code` | Cuándo ocurre |
|---|---|---|
| `400` | `VALIDATION_ERROR` | Los datos enviados no son válidos |
| `400` | `INVALID_JSON` | El cuerpo de la petición no es un JSON válido |
| `400` | `NO_MARINE_DATA` | La ubicación de la zona no tiene datos marinos (no está en la costa) |
| `404` | `NOT_FOUND` | La zona o la ruta no existen |
| `500` | `INTERNAL_ERROR` | Error inesperado en el servidor |
| `502` | `UPSTREAM_ERROR` | Open-Meteo no responde o devuelve un error |

El campo `message` está pensado para mostrarlo directamente al usuario.

---

## Objeto `Spot` (zona de pesca)

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | `string` | Identificador único (UUID), generado por el servidor |
| `name` | `string` | Nombre de la zona (1 a 60 caracteres) |
| `latitude` | `number` | Latitud, entre -90 y 90 (se guarda con 5 decimales) |
| `longitude` | `number` | Longitud, entre -180 y 180 (se guarda con 5 decimales) |
| `type` | `string` | Tipo de sitio: `playa`, `espigon` o `roca` |
| `waterType` | `string` | Tipo de agua. De momento siempre `mar` (futuro: `interior`) |
| `notes` | `string` (opcional) | Notas del usuario (máximo 500 caracteres) |
| `createdAt` | `string` | Fecha de creación (ISO 8601) |
| `updatedAt` | `string` | Fecha de la última modificación (ISO 8601) |

---

## `GET /health`

Comprueba que la API está funcionando.

**Respuesta `200`**

```json
{
  "status": "ok",
  "timestamp": "2026-12-23T13:45:13.212Z"
}
```

---

## `GET /spots`

Devuelve la lista de todas las zonas.

**Respuesta `200`**

```json
[
  {
    "id": "a1b2c3d4-0001-4000-8000-000000000001",
    "name": "Playa de la Concha",
    "latitude": 43.318,
    "longitude": -1.987,
    "type": "playa",
    "waterType": "mar",
    "notes": "Zona de ejemplo. Mejor con marea subiendo.",
    "createdAt": "2026-12-23T14:23:11.921Z",
    "updatedAt": "2026-12-23T14:23:11.921Z"
  },
  {
    "id": "a1b2c3d4-0002-4000-8000-000000000002",
    "name": "Espigón de la Malvarrosa",
    "latitude": 39.47,
    "longitude": -0.322,
    "type": "espigon",
    "waterType": "mar",
    "notes": "Zona de ejemplo. En el Mediterráneo la marea apenas se nota.",
    "createdAt": "2026-12-23T14:23:11.921Z",
    "updatedAt": "2026-12-23T14:23:11.921Z"
  }
]
```

---

## `GET /spots/:id`

Devuelve una zona por su `id`.

**Ejemplo:** `GET /api/v1/spots/a1b2c3d4-0002-4000-8000-000000000002`

**Respuesta `200`**

```json
{
  "id": "a1b2c3d4-0002-4000-8000-000000000002",
  "name": "Espigón de la Malvarrosa",
  "latitude": 39.47,
  "longitude": -0.322,
  "type": "espigon",
  "waterType": "mar",
  "notes": "Zona de ejemplo. En el Mediterráneo la marea apenas se nota.",
  "createdAt": "2026-12-23T14:23:11.921Z",
  "updatedAt": "2026-12-23T14:23:11.921Z"
}
```

**Respuesta `404`**

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "No existe ninguna zona con id no-existe"
  }
}
```

---

## `POST /spots`

Crea una zona nueva.

**Cuerpo de la petición**

| Campo | Obligatorio | Validación |
|---|---|---|
| `name` | Sí | Texto de 1 a 60 caracteres (se eliminan los espacios del principio y del final) |
| `latitude` | Sí | Número entre -90 y 90 |
| `longitude` | Sí | Número entre -180 y 180 |
| `type` | Sí | `playa`, `espigon` o `roca` |
| `notes` | No | Texto de hasta 500 caracteres |

```json
{
  "name": "Puerto de prueba",
  "latitude": 43.36234567,
  "longitude": -8.41,
  "type": "espigon",
  "notes": "Mejor al amanecer"
}
```

**Respuesta `201`**: la zona creada, con su `id` y sus fechas. Las coordenadas se redondean a 5 decimales.

```json
{
  "id": "3f5efeb0-fe5a-48c8-a528-90e734aea044",
  "name": "Puerto de prueba",
  "latitude": 43.36235,
  "longitude": -8.41,
  "type": "espigon",
  "notes": "Mejor al amanecer",
  "waterType": "mar",
  "createdAt": "2026-12-23T14:23:15.267Z",
  "updatedAt": "2026-12-23T14:23:15.267Z"
}
```

**Respuestas `400`** (ejemplos)

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "El nombre es obligatorio" } }
```

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "La latitud debe ser un número" } }
```

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "El tipo de zona debe ser uno de: playa, espigon, roca" } }
```

```json
{ "error": { "code": "INVALID_JSON", "message": "El cuerpo de la petición no es un JSON válido" } }
```

---

## `PATCH /spots/:id`

Modifica una zona. Solo se envían los campos que se quieren cambiar (con las mismas validaciones que en `POST`), y tiene que haber al menos uno.

**Ejemplo:** `PATCH /api/v1/spots/a1b2c3d4-0001-4000-8000-000000000001`

```json
{
  "name": "Concha (editada)"
}
```

**Respuesta `200`**: la zona completa ya modificada, con `updatedAt` actualizado.

```json
{
  "id": "a1b2c3d4-0001-4000-8000-000000000001",
  "name": "Concha (editada)",
  "latitude": 43.318,
  "longitude": -1.987,
  "type": "playa",
  "waterType": "mar",
  "notes": "Zona de ejemplo. Mejor con marea subiendo.",
  "createdAt": "2026-12-23T14:23:11.921Z",
  "updatedAt": "2026-12-23T14:23:15.305Z"
}
```

**Respuestas de error**

- `400`: algún campo no es válido, o el cuerpo está vacío (`"Debes enviar al menos un campo para modificar"`).
- `404`: la zona no existe.

---

## `DELETE /spots/:id`

Elimina una zona.

**Ejemplo:** `DELETE /api/v1/spots/a1b2c3d4-0003-4000-8000-000000000003`

**Respuesta `204`**: sin contenido. La zona se ha eliminado.

**Respuesta `404`**: la zona no existe (por ejemplo, porque ya se había eliminado).

---

## `GET /spots/:id/conditions`

Devuelve las condiciones meteorológicas de una zona: las actuales, la previsión de las próximas 24 horas y el índice de pesca orientativo.

El backend consulta a la vez la API meteorológica y la API marina de Open-Meteo con las coordenadas de la zona, combina los datos hora a hora y calcula la tendencia de la presión y el índice de pesca.

**Ejemplo:** `GET /api/v1/spots/a1b2c3d4-0003-4000-8000-000000000003/conditions`

**Respuesta `200`** (datos reales; la previsión `hourly` se ha recortado a 2 de sus 24 horas)

```json
{
  "spotId": "a1b2c3d4-0003-4000-8000-000000000003",
  "generatedAt": "2026-12-23T15:05:20.922Z",
  "timezone": "Europe/Madrid",
  "current": {
    "time": "2026-12-23T16:00",
    "airTemperature": 15.5,
    "pressure": 1028.1,
    "windSpeed": 21.7,
    "windGusts": 38.2,
    "windDirection": 85,
    "precipitation": 0,
    "marine": {
      "waveHeight": 0.94,
      "wavePeriod": 4.7,
      "waveDirection": 70,
      "seaTemperature": 15.6
    },
    "pressureTrend": "estable",
    "pressureChange3h": 0.3
  },
  "hourly": [
    {
      "time": "2026-12-23T16:00",
      "airTemperature": 15.5,
      "pressure": 1028.1,
      "windSpeed": 21.7,
      "windGusts": 38.2,
      "windDirection": 85,
      "precipitation": 0,
      "marine": { "waveHeight": 0.94, "wavePeriod": 4.7, "waveDirection": 70, "seaTemperature": 15.6 }
    },
    {
      "time": "2026-12-23T17:00",
      "airTemperature": 15,
      "pressure": 1028.6,
      "windSpeed": 20.5,
      "windGusts": 38.2,
      "windDirection": 87,
      "precipitation": 0,
      "marine": { "waveHeight": 0.94, "wavePeriod": 4.8, "waveDirection": 74, "seaTemperature": 15.6 }
    }
  ],
  "fishingIndex": {
    "level": "regular",
    "reasons": [
      "Viento constante de 21,7 km/h, moderado (regular)",
      "Olas de 0,94 m (buena)",
      "Rachas puntuales de hasta 38,2 km/h (regular)",
      "Presión estable (0,3 hPa en 3 h)"
    ],
    "warnings": [
      "El viento es moderado la mayor parte del tiempo (21,7 km/h), pero puede haber rachas puntuales de hasta 38,2 km/h que dificulten el lance o muevan el sedal en algunos momentos."
    ]
  },
  "tide": {
    "state": "subiendo",
    "height": 0.07,
    "events": [
      { "type": "pleamar", "time": "2026-12-23T18:35", "height": 0.15, "change": 0.27 },
      { "type": "bajamar", "time": "2026-12-24T00:50", "height": -0.14, "change": 0.29 }
    ],
    "range": 0.29,
    "significant": false
  },
  "bestHours": {
    "maxScore": 5,
    "windows": [
      {
        "start": "2026-12-23T16:00",
        "end": "2026-12-23T19:00",
        "rating": "muy buena",
        "score": 4,
        "reasons": ["Mar y viento tranquilos", "Atardecer", "Presión bajando suavemente"]
      }
    ]
  },
  "daylight": [
    { "date": "2026-12-23", "sunrise": "2026-12-23T08:13", "sunset": "2026-12-23T17:43" },
    { "date": "2026-12-24", "sunrise": "2026-12-24T08:13", "sunset": "2026-12-24T17:44" }
  ],
  "source": "open-meteo"
}
```

### Campos de la respuesta

| Campo | Descripción |
|---|---|
| `timezone` | Zona horaria de la ubicación. Las horas (`time`) están en hora local de esa zona |
| `current` | Condiciones de la hora actual |
| `current.pressureTrend` | `sube`, `baja` o `estable`, comparando con hace 3 horas (cambio de 1 hPa o más) |
| `current.pressureChange3h` | Diferencia de presión respecto a hace 3 horas, en hPa |
| `hourly` | Condiciones hora a hora de las próximas 24 horas (la primera es la actual) |
| `marine` | Datos del mar. Solo aparece en zonas de mar |
| `fishingIndex.level` | `buena`, `regular` o `mala` |
| `fishingIndex.reasons` | Un motivo por cada factor que se ha tenido en cuenta |
| `fishingIndex.warnings` | Avisos a destacar en la interfaz (por ejemplo, rachas fuertes). Puede estar vacío |
| `tide` | Marea. Solo aparece si Open-Meteo tiene datos del nivel del mar para la zona |
| `tide.state` | `subiendo`, `bajando`, `pleamar` o `bajamar` |
| `tide.height` | Nivel actual del mar, en m respecto al nivel medio |
| `tide.events` | Próximas pleamares y bajamares (hasta 4), con hora local aproximada a 5 minutos |
| `tide.events[].height` | Altura en m respecto al **nivel medio del mar**. No coincide con las tablas oficiales, que miden desde el cero hidrográfico |
| `tide.events[].change` | Metros que sube (pleamar) o baja (bajamar) el agua desde la marea anterior. Es el dato que muestra la app |
| `tide.range` | Diferencia en m entre el nivel más alto y el más bajo de las próximas 24 horas |
| `tide.significant` | `false` si la diferencia es de menos de 30 cm (la marea apenas se nota, como en el Mediterráneo) |
| `bestHours.windows` | Mejores horas para pescar de las próximas 24 horas: como mucho 3 franjas, por orden de hora. Vacío si el mar o el viento están mal todo el día |
| `bestHours.windows[].start` / `end` | Hora local en que empieza la franja y en que termina (la última hora más una) |
| `bestHours.windows[].rating` | `muy buena` (4 o 5 puntos), `buena` (3) o `aceptable` (2, solo si no hay nada mejor) |
| `bestHours.windows[].score` | Puntuación de la mejor hora de la franja, de 0 a `bestHours.maxScore` (5) |
| `bestHours.windows[].reasons` | Qué la hace buena: `Mar y viento tranquilos`, `Marea subiendo`, `Amanecer`, `Atardecer`, `Presión bajando suavemente`… |
| `daylight` | Amanecer y atardecer (hora local, aproximada al minuto) de los días de la previsión, normalmente hoy y mañana |

**Unidades:** temperaturas en °C, presión en hPa, viento y rachas en km/h, direcciones en grados (de dónde viene el viento o el oleaje; 0° = norte), precipitación en mm, altura de ola en metros y periodo de ola en segundos.

Los criterios del índice de pesca están explicados en [design.md](design.md#8-índice-de-pesca-orientativo), el cálculo de la marea en [design.md](design.md#81-marea) y el de las mejores horas en [design.md](design.md#82-mejores-horas-del-día-bonus-31122026). La marea es orientativa y no sirve para navegar.

**Respuestas de error**

- `404`: la zona no existe.
- `400` `NO_MARINE_DATA`: la ubicación no tiene datos marinos.

  ```json
  {
    "error": {
      "code": "NO_MARINE_DATA",
      "message": "No hay datos marinos para esta ubicación. Comprueba que la zona está en la costa."
    }
  }
  ```

- `502` `UPSTREAM_ERROR`: Open-Meteo no responde en 8 segundos o devuelve un error.

  ```json
  {
    "error": {
      "code": "UPSTREAM_ERROR",
      "message": "No se ha podido conectar con el servicio meteorológico"
    }
  }
  ```

---

## Documentación interactiva con Swagger (bonus)

> Mejora añadida después de la entrega (30/12/2026).

Además de este documento, la API se describe en una **especificación OpenAPI**: un archivo JSON con un formato estándar que explica cada endpoint, sus parámetros, el cuerpo de las peticiones y las respuestas, con sus tipos. Al ser un estándar, lo entienden muchas herramientas: Swagger UI, Postman (que puede importarlo y crear las peticiones solo), generadores de código…

| Dirección | Qué es |
|---|---|
| `/api/v1/openapi.json` | La especificación OpenAPI 3.1, en JSON |
| `/api/docs` | **Swagger UI**: una página que lee la especificación y muestra la API de forma visual |

En local: http://localhost:3000/api/docs (o http://localhost:5173/api/docs, a través del proxy de Vite). En producción: https://pesca-fullstack.vercel.app/api/docs.

**Cómo se usa Swagger UI:** cada endpoint aparece con su color según el método (`GET` azul, `POST` verde, `PATCH` turquesa y `DELETE` rojo). Al desplegarlo se ven sus parámetros, el cuerpo que espera, las respuestas posibles con ejemplos y los esquemas de los datos. Con **Try it out** → **Execute** se lanza la petición de verdad y se ve la respuesta, con el comando `curl` equivalente. En producción, las peticiones que crean, modifican o borran zonas cambian los datos reales de la app (que, de todas formas, vuelven a los de ejemplo cuando se reinicia el servidor).

**Archivos:**

| Archivo | Qué hace |
|---|---|
| `server/src/docs/openapi.ts` | La especificación. Los esquemas copian los tipos de `server/src/types/` |
| `server/src/routes/docs.routes.ts` | Sirve la especificación en JSON y la página de Swagger UI |

**Decisiones:**

- **Swagger UI desde la CDN de jsDelivr, sin instalar nada.** La página carga Swagger UI desde `cdn.jsdelivr.net` con la **versión fija** (5.36.0). Así no se añade ninguna dependencia al proyecto y funciona igual en local que en la función de Vercel. La alternativa, el paquete `swagger-ui-express`, sirve los archivos de Swagger desde `node_modules`, y en Vercel habría que comprobar que esos archivos se incluyen en la función.
- **Con `integrity` (SRI, *Subresource Integrity*).** Cargar código de otro servidor tiene un riesgo: si alguien modificara el archivo en la CDN, mi página ejecutaría ese código. Con el atributo `integrity`, el navegador calcula el hash del archivo descargado y, si no coincide con el que he puesto, **no lo ejecuta**. Los hashes se calcularon a partir del paquete oficial de npm.
- **La especificación se escribe a mano.** Hay herramientas que la generan a partir del código, pero con 7 endpoints es más sencillo y se entiende mejor escrita directamente. El inconveniente es que **hay que mantenerla**: si cambia la API, hay que cambiar también `openapi.ts`. Para comprobar que coinciden, la probé contra las respuestas reales de la API (ver [testing.md](testing.md#9-documentación-de-la-api-con-swagger-bonus-30122026)).
- **`servers: /api/v1`**, una dirección relativa: el botón Execute funciona igual en local que en producción, sin cambiar nada.

## Cabeceras de seguridad

> Mejora añadida después de la entrega (31/12/2026).

Por defecto, Express añade a **todas** las respuestas la cabecera `X-Powered-By: Express`. No sirve para nada en el funcionamiento de la app, y le dice a cualquiera que mire las cabeceras (con F12, `curl -I` o una herramienta de escaneo) qué tecnología hay detrás del servidor.

Se ha desactivado con una línea en `server/src/app.ts`:

```ts
app.disable('x-powered-by')
```

**Por qué:** es una recomendación de la propia guía de seguridad de Express y de OWASP. Ocultarla **no corrige ninguna vulnerabilidad**: si Express tuviera un fallo, seguiría ahí. Lo que hace es no regalar información. Un atacante que busca servidores con una versión vulnerable de Express tendría que averiguarlo por otros medios, en lugar de leerlo directamente en la respuesta. Es la idea de **reducir la información expuesta**, una medida más dentro de la defensa en profundidad, no un sustituto de mantener las dependencias actualizadas.

### Cabeceras de la plataforma

Vercel añade sus propias cabeceras (`server: Vercel`, `x-vercel-id`…), que forman parte de la plataforma y no se pueden quitar desde la app. Además, ya añade `Strict-Transport-Security` (HSTS), que obliga al navegador a usar siempre HTTPS.

### Cabeceras añadidas en `vercel.json` (31/12/2026)

Salieron en una revisión rápida de las cabeceras de producción. Están en el apartado `headers` de `vercel.json` (ver [deployment.md](deployment.md#22-verceljson)), así que Vercel las añade a **todas** las respuestas: la web, los archivos de `assets/` y la API.

| Cabecera | Valor | Qué evita |
|---|---|---|
| `X-Content-Type-Options` | `nosniff` | Que el navegador "adivine" el tipo de un archivo. Sin ella, un archivo que el servidor manda como texto podría acabar ejecutándose como JavaScript si su contenido lo parece. Con `nosniff`, el navegador respeta siempre el `Content-Type` |
| `X-Frame-Options` | `DENY` | Que otra web meta la app dentro de la suya con un `<iframe>`. Es la base del **clickjacking**: la web atacante pone la app invisible encima de un botón suyo, y el usuario cree que pulsa una cosa cuando en realidad pulsa, por ejemplo, "Borrar zona". La app nunca se usa dentro de otra web, así que se prohíbe del todo |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Que, al salir de la app hacia otra web, se envíe la dirección completa de la página en la que estaba el usuario. Con este valor, a otras webs solo les llega el dominio (`https://pesca-fullstack.vercel.app`), sin la ruta ni los parámetros, y nada si se pasa de HTTPS a HTTP |

**Por qué en `vercel.json` y no en Express:** así cubren también la web y los archivos estáticos, que no pasan por Express. Por eso no aparecen en local con `npm run dev`; solo en Vercel.

### Lo que queda para la auditoría completa

- **`Content-Security-Policy` (CSP):** es la cabecera que dice al navegador de qué sitios puede cargar scripts, estilos o imágenes, y la defensa más fuerte contra XSS. Es más delicada: una regla demasiado estricta rompe la app (Swagger carga sus archivos de jsDelivr y usa un script dentro del HTML). Se configurará en la **auditoría de seguridad completa**, al terminar el proyecto 6, cuando se sepa todo lo que carga la app con la base de datos.
- **`Permissions-Policy`:** limita qué funciones del navegador puede usar la página (cámara, micrófono, ubicación…). Hay que dejar la ubicación permitida, porque la usa el botón "Usar mi ubicación". También queda para la auditoría.

## Cómo probar la API

**Lo más cómodo:** abrir [`/api/docs`](#documentación-interactiva-con-swagger-bonus) y usar **Try it out**.

**Peticiones GET:** basta con abrir la URL en el navegador, por ejemplo `http://localhost:5173/api/v1/spots`.

**Resto de peticiones desde PowerShell** (Windows):

```powershell
# Crear una zona
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/v1/spots `
  -ContentType "application/json" `
  -Body '{"name":"Mi zona","latitude":43.36,"longitude":-8.41,"type":"espigon"}'

# Modificar una zona
Invoke-RestMethod -Method Patch -Uri http://localhost:3000/api/v1/spots/<id> `
  -ContentType "application/json" -Body '{"name":"Nuevo nombre"}'

# Eliminar una zona
Invoke-RestMethod -Method Delete -Uri http://localhost:3000/api/v1/spots/<id>
```

**Desde Linux o macOS** (con `curl`):

```bash
curl -X POST http://localhost:3000/api/v1/spots \
  -H "Content-Type: application/json" \
  -d '{"name":"Mi zona","latitude":43.36,"longitude":-8.41,"type":"espigon"}'
```

También se puede usar Postman.

## Limitaciones

- Las zonas se guardan **en memoria**: al reiniciar el servidor se vuelven a cargar las 3 zonas de ejemplo y se pierden los cambios. Se resolverá con la base de datos del proyecto 6.
- No hay usuarios: todas las peticiones ven y modifican las mismas zonas.
- Los datos meteorológicos son orientativos y proceden de modelos de Open-Meteo, que es gratuito para uso no comercial.
