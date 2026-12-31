# Arquitectura de la aplicación

En este documento explico cómo está organizada la aplicación por dentro: los componentes del frontend, cómo se gestiona el estado, el diseño de la API, qué datos se guardan en cada sitio y cómo fluyen los datos entre las partes. También recojo los puntos que dejo preparados para las mejoras futuras.

## 1. Visión general

La aplicación tiene tres partes:

```mermaid
flowchart LR
    U["Usuario<br/>(móvil u ordenador)"] --> F["Frontend<br/>React + TypeScript + Tailwind"]
    F -- "fetch /api/v1/..." --> B["Backend<br/>Express (API REST)"]
    B -- "zonas" --> R[("Repositorio<br/>datos en memoria")]
    B -- "condiciones" --> O["Open-Meteo<br/>API marina y meteorológica"]
```

- **Frontend (`src/`):** la interfaz que ve el usuario. Solo habla con mi API, nunca directamente con Open-Meteo.
- **Backend (`server/src/`):** la API REST con Express. Gestiona las zonas de pesca y hace de intermediario con Open-Meteo.
- **Open-Meteo:** API pública y gratuita, sin clave, de la que salen los datos del mar y del tiempo.

Que el frontend pase siempre por mi backend tiene varias ventajas: el frontend recibe los datos ya limpios y con mis propios tipos, la lógica (como el índice de pesca) está en un único sitio, y si algún día cambio de proveedor meteorológico o necesito una API key, el frontend no se entera.

## 2. Frontend

### 2.1 Páginas

| Ruta | Página | Qué muestra |
|---|---|---|
| `/` | `HomePage` | Lista de mis zonas, con buscador |
| `/spots/new` | `SpotFormPage` | Formulario para crear una zona |
| `/spots/:id` | `SpotDetailPage` | Índice de pesca, condiciones actuales, marea y previsión por horas de una zona |
| `/spots/:id/edit` | `SpotFormPage` | El mismo formulario, para editar una zona existente |
| `/settings` | `SettingsPage` | Preferencias: unidades y tema |
| `*` | `NotFoundPage` | Página 404 para cualquier ruta que no exista |

El detalle de las rutas está en [routing.md](routing.md).

### 2.2 Estructura de componentes

```mermaid
flowchart TD
    App --> Layout["Layout<br/>(cabecera, navegación y Outlet)"]
    Layout --> Pages["Página actual"]
    Pages --> HomePage
    Pages --> SpotDetailPage
    Pages --> SpotFormPage
    Pages --> SettingsPage
    Pages --> NotFoundPage
    HomePage --> SpotList --> SpotCard
    SpotDetailPage --> SpotConditionsSection
    SpotDetailPage --> Modal["Modal<br/>(confirmar borrado)"]
    SpotConditionsSection --> FishingIndexCard --> FishingIndexBadge
    SpotConditionsSection --> ConditionsPanel
    SpotConditionsSection --> TideCard
    SpotConditionsSection --> HourlyForecast
    SpotFormPage --> SpotForm --> FormField
```

- **`Layout`:** estructura común de todas las páginas: cabecera, navegación (abajo en el móvil, en la cabecera a partir de la tablet) y el hueco `<Outlet />`, donde React Router pinta la página actual.
- **Componentes de página:** combinan componentes más pequeños y obtienen los datos con los custom hooks.

### 2.3 Componentes reutilizables

Son componentes genéricos que no saben nada de la pesca y se usan en varias partes de la app:

| Componente | Uso |
|---|---|
| `Button` | Botones con variantes (principal, secundario, peligro) |
| `Card` | Contenedor con fondo, bordes redondeados y sombra |
| `FormField` | Campo de formulario con etiqueta y mensaje de error |
| `Loader` | Indicador de carga |
| `ErrorMessage` | Mensaje de error con botón de reintentar |
| `Modal` | Ventana de confirmación (por ejemplo, al borrar una zona) |
| `BackLink` | Enlace para volver ("← Mis zonas") con tamaño cómodo para el dedo |

Y componentes propios de la app, que se apoyan en los anteriores: `SpotCard`, `SpotList`, `SpotForm`, `ConditionsPanel`, `FishingIndexCard`, `FishingIndexBadge`, `TideCard`, `HourlyForecast` y `SpotConditionsSection`.

Todos tienen sus props tipadas con TypeScript. El detalle está en [components.md](components.md).

### 2.4 Diseño mobile-first y responsive

La app se usará sobre todo desde el móvil, en la playa o justo antes de salir a pescar, así que se diseña **primero para móvil** y después se adapta a pantallas más grandes.

**Cómo se hace con Tailwind:** las clases sin prefijo se aplican siempre (son las del móvil) y las que llevan prefijo solo a partir de cierto ancho. Por ejemplo, `grid-cols-2 sm:grid-cols-3` son 2 columnas en el móvil y 3 a partir de 640 px. Se escribe primero lo del móvil y luego se añade lo de pantallas grandes, nunca al revés.

| Ancho | Prefijo | Qué cambia |
|---|---|---|
| Móvil (menos de 640 px) | (ninguno) | Navegación en una **barra fija abajo**, al alcance del pulgar. Todo en una columna. El modal de borrar sale **pegado abajo**. Botones del formulario a todo el ancho |
| A partir de 640 px | `sm:` | El panel de condiciones pasa de 2 a 3 columnas. Los botones del modal y del formulario se ponen en fila. El modal sale centrado |
| A partir de 768 px (tablet) | `md:` | La barra de abajo desaparece y los enlaces pasan a la **cabecera**. La lista de zonas pasa a 2 columnas |
| A partir de 1024 px (ordenador) | `lg:` | El contenido se ensancha hasta 1152 px. La lista de zonas pasa a 3 columnas. El detalle se organiza en una cuadrícula (ver más abajo). El formulario y los Ajustes se quedan en una columna centrada de 672 px |

**Ancho máximo:** el contenido nunca ocupa todo el ancho de la pantalla:
- Hasta 1024 px, una columna de 768 px como máximo (`max-w-3xl`).
- En el ordenador, hasta **1152 px** (`lg:max-w-6xl`), centrado.
- El **formulario** y los **Ajustes** se quedan siempre en 672 px (`max-w-2xl`). Un formulario de una columna estirado a todo el ancho se lee peor: los campos se vuelven muy largos y la vista tiene que recorrer demasiado.

**El detalle en el ordenador:** las tarjetas se colocan en una cuadrícula de 5 columnas (`lg:grid-cols-5`):

```
┌── Índice de pesca (2) ──┬──── Condiciones ahora (3) ────┐
├──────────── Marea (5): las 4 pleamares y bajamares en fila ────────────┤
└──── Próximas 24 horas (5): las 24 horas a la vista, 8 por fila ────────┘
```

En la previsión por horas, en el móvil se desliza en horizontal; en el ordenador hay sitio para mostrar las 24 horas de golpe en una cuadrícula de 8 columnas y 3 filas, sin desplazarse. En el móvil y la tablet el orden de las tarjetas no cambia.

### 2.5 Cambio tras revisar el resultado en el ordenador (30/12/2026)

La primera versión del diseño responsive limitaba el contenido a 768 px en todas las pantallas, pensando en que los textos no se estirasen. Al comprobar el resultado en el ordenador vi que se quedaba **demasiado pequeño**: una franja estrecha en el centro, mucho espacio vacío a los lados y la necesidad de hacer scroll para ver cosas que cabían a la vez (en el detalle solo se veían 7 horas de la previsión).

Decidí aprovechar el ancho **solo a partir de 1024 px** (`lg:`), sin tocar el móvil ni la tablet, que ya estaban bien:

| | Antes | Después |
|---|---|---|
| Ancho del contenido en el ordenador | 768 px | 1152 px |
| Mis zonas | 2 columnas | 3 columnas |
| Detalle | Todo en una columna | Índice y condiciones lado a lado; marea y previsión a todo el ancho |
| Previsión por horas | Se ven 7 horas, el resto con scroll | Se ven las 24 horas |
| Formulario y Ajustes | 768 px | 672 px, centrados |

Primero probé a poner las condiciones a la derecha ocupando dos filas (al lado del índice y de la marea), pero quedaba un hueco blanco grande dentro de la tarjeta. Lo cambié a que el índice y las condiciones compartan fila y la marea ocupe todo el ancho, con sus 4 pleamares y bajamares en fila. Las comprobaciones están en [testing.md](testing.md#6-ajuste-del-diseño-para-ordenador-30122026).

**Pensado para el dedo:**
- Los botones, enlaces y campos miden al menos **44 px de alto** (`min-h-11` o `py-3`), el tamaño que recomiendan las guías de Apple y de accesibilidad para pulsar con el dedo sin equivocarse. La única excepción es el enlace a Open-Meteo, que va dentro de una frase de texto pequeño (los enlaces dentro de un texto son una excepción aceptada en las pautas de accesibilidad). Lo comprobé midiendo todos los elementos pulsables de cada página (ver [testing.md](testing.md)).
- Los campos de texto usan letra de 16 px (`text-base`). Con menos, el iPhone hace zoom automáticamente al tocar el campo.
- Toda la tarjeta de una zona es pulsable, no solo el nombre.
- La previsión por horas se **desliza en horizontal** con el dedo en lugar de ocupar 24 filas.
- El contenido deja un hueco abajo (`pb-24`) para que la barra fija no tape lo último de la página.

**Tema claro y oscuro:** se elige en Ajustes o con el botón de la cabecera, y se guarda en el navegador. Todos los componentes tienen sus colores para los dos temas (clases `dark:`). Ver [context.md](context.md).

## 3. Gestión del estado

Cada tipo de dato se guarda donde tiene sentido:

| Tipo de estado | Dónde vive | Ejemplos |
|---|---|---|
| **Estado local** | `useState` dentro del componente | Valores del formulario, si un modal está abierto |
| **Datos del servidor** | En el backend; el frontend los pide con custom hooks | Zonas de pesca, condiciones meteorológicas |
| **Estado global** | Context API (`PreferencesContext`) | Unidades (km/h o nudos) y tema claro u oscuro |
| **Estado en la URL** | Parámetros de React Router | El `id` de la zona que se está viendo (`/spots/:id`) |

- **La API es la única fuente de verdad para las zonas.** El frontend no guarda copias de las zonas en `localStorage`: siempre las pide al servidor. Así no puede haber dos versiones distintas de los mismos datos.
- **Custom hooks para los datos del servidor:** `useSpots()`, `useSpot(id)` y `useSpotConditions(id)`, construidos sobre el hook genérico `useApi`, encapsulan la llamada a la API y los tres estados de red: **cargando**, **datos** y **error**. Los componentes solo usan el resultado.
- **Context solo para lo que de verdad es global:** las preferencias se usan en muchas partes de la app (cabecera, paneles de condiciones, ajustes), así que pasarlas por props de componente en componente sería incómodo. El resto del estado no va en Context.

Los detalles están en [hooks.md](hooks.md) y [context.md](context.md).

## 4. Backend: arquitectura por capas

```mermaid
flowchart LR
    Req["Petición HTTP"] --> Routes --> Controllers --> Services
    Services --> Repositories --> Mem[("Memoria")]
    Services --> Weather["weather.service<br/>Open-Meteo"]
```

| Capa | Carpeta | Responsabilidad |
|---|---|---|
| **Routes** | `routes/` | Define qué URL y qué verbo HTTP llama a qué controlador |
| **Controllers** | `controllers/` | Recibe la petición, **valida los datos de entrada** y devuelve la respuesta con el código HTTP adecuado |
| **Services** | `services/` | La lógica de negocio: reglas de las zonas, llamadas a Open-Meteo, cálculo del índice de pesca y de la marea |
| **Repositories** | `repositories/` | El acceso a los datos. Ahora, un array en memoria; en el proyecto 6, PostgreSQL |

Carpetas de apoyo:

| Carpeta | Contenido |
|---|---|
| `validators/` | Funciones que validan los datos de entrada; las usan los controladores |
| `middlewares/` | El middleware de errores y el de rutas no encontradas (404) |
| `utils/` | La clase `HttpError`, para lanzar errores con su código HTTP desde cualquier capa |
| `types/` | Los tipos de TypeScript (`Spot`, `ApiError`…) |
| `data/` | Los datos de ejemplo que se cargan al arrancar |
| `config/` | La configuración leída de las variables de entorno |

Cada capa solo habla con la siguiente. Por ejemplo, un controlador nunca toca el array de datos directamente: se lo pide al service, y el service al repositorio.

**Validación en la frontera de red:** los datos que llegan del exterior (el cuerpo de un `POST`, el `id` de la URL) se validan en el controlador antes de pasar a las demás capas. Si algo no es válido, se responde `400` con un mensaje claro y la petición no sigue.

**Errores:** un middleware de errores al final de la cadena captura cualquier fallo no previsto y responde `500` con un formato común, sin mostrar detalles internos al usuario.

## 5. API REST

Todas las rutas empiezan por `/api/v1`. El `v1` permite crear una `v2` en el futuro sin romper lo que ya funciona.

### 5.1 Endpoints

| Método | Ruta | Qué hace | Respuestas |
|---|---|---|---|
| `GET` | `/api/v1/health` | Comprueba que la API funciona | `200` |
| `GET` | `/api/v1/spots` | Lista todas las zonas | `200` |
| `GET` | `/api/v1/spots/:id` | Devuelve una zona | `200`, `404` |
| `POST` | `/api/v1/spots` | Crea una zona | `201`, `400` |
| `PATCH` | `/api/v1/spots/:id` | Modifica una zona (solo los campos enviados) | `200`, `400`, `404` |
| `DELETE` | `/api/v1/spots/:id` | Elimina una zona | `204`, `404` |
| `GET` | `/api/v1/spots/:id/conditions` | Condiciones actuales, previsión por horas e índice de pesca de una zona | `200`, `400`, `404`, `502` |

Significado de los códigos:

- `200` OK · `201` creado · `204` eliminado, sin contenido en la respuesta.
- `400` datos no válidos, o la ubicación no tiene datos marinos (no está en la costa).
- `404` la zona no existe.
- `500` error interno del servidor.
- `502` Open-Meteo no ha respondido o ha respondido con error.

Los ejemplos completos de petición y respuesta están en [api.md](api.md).

### 5.2 Contratos de datos

Estos tipos de TypeScript son el "contrato" entre backend y frontend: los dos usan exactamente la misma forma de datos.

```ts
type SpotType = 'playa' | 'espigon' | 'roca'
type WaterType = 'mar' // futuro: 'interior'

interface Spot {
  id: string          // UUID generado por el servidor
  name: string
  latitude: number
  longitude: number
  type: SpotType
  waterType: WaterType
  notes?: string
  userId?: string     // futuro: usuarios
  isPublic?: boolean  // futuro: compartir zonas
  createdAt: string   // fecha ISO 8601
  updatedAt: string
}

// Lo que envía el frontend para crear o editar una zona
type CreateSpotInput = Pick<Spot, 'name' | 'latitude' | 'longitude' | 'type'> & { notes?: string }
type UpdateSpotInput = Partial<CreateSpotInput>

// Condiciones en un momento concreto
interface ConditionsSnapshot {
  time: string            // fecha y hora ISO 8601
  airTemperature: number  // °C
  pressure: number        // hPa
  windSpeed: number       // km/h
  windGusts: number       // km/h
  windDirection: number   // grados
  precipitation: number   // mm
  marine?: {              // solo en zonas de mar
    waveHeight: number    // m
    wavePeriod: number    // s
    waveDirection: number // grados
    seaTemperature: number // °C
  }
}

interface FishingIndex {
  level: 'buena' | 'regular' | 'mala'
  reasons: string[]       // por qué se ha dado esa valoración
  warnings: string[]      // avisos a destacar (por ejemplo, rachas fuertes)
}

// Respuesta de GET /api/v1/spots/:id/conditions
interface SpotConditions {
  spotId: string
  generatedAt: string
  timezone: string        // zona horaria de la ubicación (por ejemplo 'Europe/Madrid')
  current: ConditionsSnapshot & {
    pressureTrend: 'sube' | 'baja' | 'estable'
    pressureChange3h: number // hPa de diferencia respecto a hace 3 horas
  }
  hourly: ConditionsSnapshot[]
  fishingIndex: FishingIndex
  tide?: TideInfo         // solo si hay datos del nivel del mar para la zona
  source: 'open-meteo'
}

interface TideInfo {
  state: 'subiendo' | 'bajando' | 'pleamar' | 'bajamar'
  height: number          // nivel actual, en m respecto al nivel medio del mar
  events: {               // próximas pleamares y bajamares (unas 36 horas)
    type: 'pleamar' | 'bajamar'
    time: string          // hora local, aproximada a 5 minutos
    height: number        // m respecto al nivel medio del mar
    change: number        // m que sube o baja el agua desde la marea anterior
  }[]
  range: number           // m de diferencia entre el nivel más alto y el más bajo en 24 h
  significant: boolean    // false si la marea apenas se nota (Mediterráneo)
}

// Formato común de los errores
interface ApiError {
  error: {
    code: string     // por ejemplo 'VALIDATION_ERROR', 'NOT_FOUND', 'NO_MARINE_DATA'
    message: string  // mensaje legible para mostrar al usuario
  }
}
```

Los tipos del backend estarán en `server/src/types/` y los del frontend en `src/types/`. El contrato del cliente de API se documentará en `api-client.md`.

## 6. Qué datos se guardan en cada sitio

| Dato | Dónde se guarda | Motivo |
|---|---|---|
| Zonas de pesca | **Servidor** (memoria) | Son los datos principales y la API es la única fuente de verdad |
| Condiciones meteorológicas | **No se guardan** | Cambian continuamente; se piden a Open-Meteo cada vez |
| Preferencias (unidades, tema) | **Cliente** (`localStorage`) | Son de cada usuario y de cada dispositivo, y no hace falta enviarlas al servidor |

## 7. Flujo de datos

Ejemplo: el usuario abre el detalle de una zona.

```mermaid
sequenceDiagram
    actor U as Usuario
    participant P as SpotDetailPage
    participant H as useSpotConditions
    participant C as api/client.ts
    participant A as Express (API)
    participant S as weather.service
    participant O as Open-Meteo

    U->>P: Abre /spots/3
    P->>H: useSpotConditions("3")
    H->>C: getSpotConditions("3")
    Note over H: estado = cargando
    C->>A: GET /api/v1/spots/3/conditions
    A->>A: Busca la zona en el repositorio
    A->>S: Pide condiciones (lat, lon)
    S->>O: Peticiones a la API marina y a la meteorológica
    O-->>S: Datos en bruto
    S-->>A: SpotConditions (limpio, tipado, con índice de pesca)
    A-->>C: 200 + JSON
    C-->>H: Datos tipados
    Note over H: estado = datos (o error)
    H-->>P: Datos
    P-->>U: Muestra condiciones y previsión
```

Si algo falla por el camino (la zona no existe, Open-Meteo no responde…), la API devuelve el código de error correspondiente, el hook pasa al estado **error** y la página muestra el mensaje con un botón para reintentar.

## 8. Índice de pesca orientativo

Es una valoración sencilla, calculada en el backend (`services/`), a partir de tres factores. Esta es la propuesta inicial; los umbrales se pueden ajustar más adelante:

| Factor | Buena | Regular | Mala |
|---|---|---|---|
| Altura de ola | < 1 m | 1 – 2 m | > 2 m |
| Viento | < 20 km/h | 20 – 35 km/h | > 35 km/h |
| Rachas de viento | < 30 km/h | 30 – 50 km/h | > 50 km/h |
| Tendencia de la presión | Bajando suavemente | Estable | Subiendo rápido |

La tendencia se calcula comparando la presión actual con la de hace 3 horas: *sube* si ha subido 1 hPa o más, *baja* si ha bajado 1 hPa o más, y *estable* en otro caso. "Bajando suavemente" es una bajada de entre 1 y 3 hPa; "subiendo rápido", una subida de 2 hPa o más.

Cómo se combinan:

1. **Oleaje y viento constante** deciden la valoración base: manda el más desfavorable de los dos, porque afectan a la seguridad y a si se puede pescar.
2. **Las rachas** son momentos puntuales, así que no deciden la valoración por sí solas: si son fuertes y peores que el resto de condiciones, la bajan **un nivel como mucho**.
3. **La presión** mejora o empeora la valoración un nivel.

La respuesta incluye:

- **`reasons`**: un motivo por cada factor, para que el usuario entienda la valoración.
- **`warnings`**: avisos que la interfaz destacará. Por ejemplo, cuando hay rachas fuertes se explica la diferencia: *"El viento es flojo la mayor parte del tiempo (10 km/h), pero puede haber rachas puntuales de hasta 55 km/h que dificulten el lance o muevan el sedal en algunos momentos."* Así el usuario no se guía solo por el valor de las rachas ni solo por el del viento medio.

Es un indicador orientativo: la app mostrará siempre un aviso de que los datos proceden de modelos meteorológicos y no deben usarse como única fuente para decisiones de seguridad.

## 8.1 Marea

La marea se calcula en el backend, en `services/tide.service.ts`, a partir de la variable `sea_level_height_msl` de la API marina de Open-Meteo: el nivel del mar hora a hora, que incluye la marea y el efecto de la presión atmosférica. Para la marea se piden 40 horas de previsión en lugar de 24, así siempre se encuentran la próxima pleamar y la próxima bajamar, y 8 horas pasadas en lugar de 3, para tener también la marea anterior.

1. **Pleamares y bajamares:** son los máximos y mínimos de la serie: una hora cuyo nivel es mayor (o menor) que el de la hora anterior y el de la siguiente.
2. **Hora más precisa:** los datos son de hora en hora, pero la pleamar casi nunca cae en punto. Con los tres valores alrededor del máximo se ajusta una parábola y se calcula en qué minuto está el pico, redondeado a 5 minutos.
3. **Estado actual:** si hay una pleamar o una bajamar a menos de 1 hora, se dice que estamos en ella; si no, **subiendo** o **bajando** según el nivel de la hora anterior y la siguiente.
4. **Cuánto sube o baja el agua:** para cada pleamar o bajamar se calcula la diferencia con la marea anterior (`change`). Es lo que se muestra en la app en lugar de la altura (ver el ajuste más abajo).
5. **Marea poco significativa:** si entre el nivel más alto y el más bajo de las próximas 24 horas hay menos de 30 cm, se indica que apenas se nota. Es lo habitual en el Mediterráneo.

En el **índice de pesca** de la hora actual no cuenta, pero sí en las **mejores horas del día** (apartado 8.2): la marea subiendo suma un punto, porque muchos pescadores de costa la prefieren.

### Ajuste tras la prueba con datos reales (30/12/2026)

Al terminar la primera versión comparé el resultado de la app para la Playa de la Concha con una tabla oficial de mareas del mismo día:

| | App | Tabla oficial | Diferencia |
|---|---|---|---|
| Bajamar | 15:25 | 15:29 | 4 min |
| Pleamar | 21:50 | 21:53 | 3 min |
| Diferencia entre bajamar y pleamar | 0,72 − (−1,68) = 2,40 m | 3,42 − 1,05 = 2,37 m | 3 cm |

Las **horas** y **cuánto sube el agua** coincidían muy bien, pero las **alturas** no: la app mostraba −1,68 m y +0,72 m y la tabla 1,05 m y 3,42 m. No era un error, sino que se miden desde puntos distintos: Open-Meteo desde el **nivel medio del mar** (por eso salen negativos) y las tablas oficiales desde el **cero hidrográfico**, que es aproximadamente el nivel de las mareas más bajas.

Como un usuario que compare con una tabla podría pensar que los datos están mal, cambié lo que se muestra: en lugar de la altura, cada pleamar y bajamar indica **cuánto sube o baja el agua desde la marea anterior** ("Pleamar 21:50 · Sube 2,4 m"), que se entiende sin saber desde dónde se mide. La altura se sigue devolviendo en la API (`height`), por si se necesita más adelante.

**Limitación:** Open-Meteo avisa de que este dato no sirve para la navegación costera. Es un modelo de baja resolución y, en bahías, rías o puertos, la hora y la altura reales pueden variar. La app lo indica en la tarjeta de la marea.

## 8.2 Mejores horas del día (bonus, 31/12/2026)

El índice de pesca dice cómo está el mar **ahora**. Las mejores horas responden a otra pregunta: **¿a qué hora me conviene ir hoy o mañana?** Se calculan en el backend, en `services/bestHours.service.ts`, con los datos que ya tiene la respuesta de condiciones: no se llama a ninguna API más.

**1. Puntuación de cada hora (de 0 a 5).** Cada una de las próximas 24 horas se valora así:

| Factor | Puntos | Por qué |
|---|---|---|
| Mar y viento (oleaje, viento constante y rachas) | Buenos: **2** · Regulares: **1** · Malos: **descartada** | Es lo primero: una hora con temporal nunca se recomienda, por muy bien que esté lo demás. Usa los mismos umbrales que el índice de pesca (función `conditionsLevel()` de `fishingIndex.service.ts`), así las dos valoraciones nunca se contradicen |
| Marea subiendo | **+1** | Entre una bajamar y la siguiente pleamar. Solo donde la marea se nota (`tide.significant`): en el Mediterráneo no cuenta |
| Amanecer o atardecer | **+1** | Desde una hora antes hasta una hora después. El cambio de luz es uno de los momentos que más se recomiendan para pescar desde costa |
| Presión bajando suavemente | **+1** | Entre 1 y 3 hPa menos que 3 horas antes, el mismo criterio que el índice de pesca |
| Presión que cambia muy rápido | **−1** | Sube 2 hPa o más, o baja más de 3 hPa en 3 horas (posible cambio de tiempo) |
| Lluvia fuerte | **−1** | 2 mm o más en una hora |

La puntuación nunca baja de 0 ni pasa de 5.

**2. Franjas.** Las horas seguidas con buena puntuación se juntan en franjas ("de 19:00 a 22:00"):

- Cuentan las horas con **3 puntos o más** y, como mucho, **un punto menos que la mejor hora del día**.
- Si así salieran **más de 8 horas**, solo se quedan las de la puntuación más alta. En un día muy tranquilo casi todas las horas tendrían 3 puntos, y marcar 20 horas como "las mejores" no ayudaría a decidir.
- Si ninguna hora llega a 3 puntos, se enseñan las horas tranquilas (2 puntos) como **aceptables**. Si ni eso (temporal todo el día), no se recomienda ninguna.
- Se devuelven como mucho **3 franjas**: las de más puntuación (a igualdad, las más largas y las primeras), ordenadas por hora.

Cada franja lleva su valoración (**muy buena** con 4 o 5 puntos, **buena** con 3, **aceptable** con 2) y sus motivos (`Mar y viento tranquilos`, `Marea subiendo`, `Amanecer`, `Atardecer`, `Presión bajando suavemente`), siempre en ese orden.

**3. Amanecer y atardecer.** No los da la API de Open-Meteo que ya usamos, así que se calculan en `services/sun.service.ts` con la **ecuación del amanecer**, la misma que usa la NOAA (el servicio meteorológico de EE. UU.). Es un cálculo astronómico a partir de la fecha, la latitud y la longitud: no depende de ninguna API ni de internet. Se comprobó con la librería de astronomía *astral* de Python en varios sitios (Donostia en verano y en invierno, Cabo de Gata y Sídney) y la diferencia es de 1 o 2 minutos. Por encima del círculo polar, los días sin amanecer o sin atardecer (sol de medianoche, noche polar) simplemente no se devuelven.

Al principio se pensó en pedirlos a Open-Meteo (`daily=sunrise,sunset`), pero eso añadía un parámetro más a cada petición sin poder probar antes la combinación con `past_hours` y `forecast_hours`. Calcularlos aquí es más seguro y además se puede probar con tests.

**Por qué en el backend:** igual que el índice de pesca, es lógica de negocio. Si el día de mañana se ajustan los puntos, se cambia en un solo sitio y la web, Swagger y cualquier otro cliente reciben lo mismo.

**Limitación:** es una ayuda orientativa basada en criterios generales de pesca desde costa. Cada especie y cada zona tienen sus preferencias; en el futuro, el **diario de capturas** permitiría ajustar los puntos con las capturas reales del usuario.

## 9. Puntos de extensión (preparado para el futuro)

La aplicación queda preparada para las mejoras futuras descritas en [idea.md](idea.md):

| Punto de extensión | Qué permite en el futuro |
|---|---|
| **Capa `repositories/`** | Pasar de memoria a PostgreSQL en Neon (proyecto 6) cambiando solo esta capa. Rutas, controladores, servicios y frontend siguen igual |
| **`weather.service` como único acceso a Open-Meteo** | Añadir otros proveedores (por ejemplo, AEMET) o una caché, sin tocar el resto |
| **Campo `waterType` en `Spot`** | Ampliar la app a pesca de interior |
| **Parte `marine` opcional en `ConditionsSnapshot`** | Las zonas de interior tendrán datos meteorológicos pero no marinos, sin cambiar el tipo |
| **Campos opcionales `userId` e `isPublic`** | Añadir usuarios y zonas compartidas |
| **Versión en la URL (`/api/v1`)** | Crear una `v2` de la API sin romper la actual |
| **`.env.example` con `DATABASE_URL`** | La configuración de la base de datos ya está prevista |
| **Formulario de zona con la ubicación en un campo de texto y validación en `utils/location.ts`** | Añadir la búsqueda de la zona por su nombre con autocompletado: el resultado elegido solo tiene que rellenar la ubicación, y el resto del formulario y la API no cambian |
| **Servicio del tiempo con consulta por fecha y hora** | Base para el diario de capturas: guardar las condiciones del momento exacto de cada captura, aunque se apunte días después, usando los datos históricos de Open-Meteo |

## 10. Limitaciones conocidas

- **Datos en memoria:** las zonas se guardan en el servidor en memoria y se cargan unos datos de ejemplo al arrancar. En Vercel el servidor se reinicia cada cierto tiempo y en cada despliegue, así que los cambios pueden perderse. Es una limitación asumida en esta fase y se resuelve en el proyecto 6.
- **Sin usuarios:** todos los que usan la app ven y modifican las mismas zonas.
- **Datos orientativos:** proceden de modelos meteorológicos por horas y por zonas de varios kilómetros, no de una estación en el punto exacto.
- **Marea aproximada:** calculada con un modelo de baja resolución; no sustituye a las tablas oficiales de mareas.
- **Uso no comercial:** Open-Meteo es gratuito para uso no comercial, que es el caso de esta app.

## 11. Despliegue

Frontend y backend se despliegan juntos en un único proyecto de Vercel:

- El frontend se compila con `npm run build` y Vercel sirve los archivos estáticos.
- La API de Express se ejecuta como función de Vercel en la ruta `/api`, reutilizando `server/src/app.ts`.
- Como ambos están en la misma dirección, el frontend llama a `/api/v1/...` igual en desarrollo (gracias al proxy de Vite) que en producción.

El proceso completo está en [deployment.md](deployment.md).
