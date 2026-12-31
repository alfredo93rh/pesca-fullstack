# Hooks y custom hooks

Los **hooks** son funciones de React que empiezan por `use` y permiten a un componente tener estado, reaccionar a cambios o recordar valores entre renders. En este documento explico cómo uso cada uno en la app y los custom hooks que he creado.

Antes, una idea básica: un componente de React es una función que **se vuelve a ejecutar** (render) cada vez que cambia su estado o sus props. Todo lo que hay dentro se calcula otra vez en cada render, salvo lo que se guarde con hooks.

Reglas que hay que cumplir siempre:
- Los hooks solo se llaman **dentro de componentes o de otros hooks**.
- Siempre en el **nivel superior**: nunca dentro de un `if`, un bucle o una función interna. React identifica cada hook por el orden en que se llama.

ESLint (plugin `react-hooks`) comprueba estas reglas automáticamente con `npm run lint`.

## 1. useState: guardar estado

Guarda un valor que, cuando cambia, hace que el componente se vuelva a pintar.

```tsx
const [search, setSearch] = useState('')
// search      → valor actual
// setSearch() → cambia el valor y vuelve a pintar el componente
```

Dónde lo uso:

| Dónde | Estado | Para qué |
|---|---|---|
| `HomePage` | `search` | Texto del buscador de zonas |
| `SpotDetailPage` | `confirmOpen`, `deleting`, `deleteError` | Si el modal de borrar está abierto, si se está borrando y el error si falla |
| `useApi` | `attempt`, `result` | Número de intento (para reintentar) y resultado de la petición |
| `useGeolocation` | `position`, `loading`, `error` | La ubicación obtenida y su estado |

El buscador es un **input controlado**: su valor sale del estado (`value={search}`) y cada tecla lo actualiza (`onChange`). Así React siempre sabe lo que hay escrito.

Cuando el nuevo valor depende del anterior, uso la forma con función: `setAttempt((n) => n + 1)`. Así se parte siempre del valor más reciente.

## 2. useEffect: efectos secundarios

Un efecto secundario es algo que se sale del "pintar la pantalla": pedir datos a la API, escuchar el teclado, temporizadores… `useEffect` ejecuta ese código **después** del render.

```tsx
useEffect(() => {
  // código del efecto
  return () => {
    // limpieza (opcional): se ejecuta antes de repetir el efecto o al quitar el componente
  }
}, [dependencias]) // el efecto se repite solo cuando cambia alguna de ellas
```

Dónde lo uso:

**a) Pedir datos a la API** (en `useApi`): el efecto lanza la petición cuando cambia la petición actual. La **limpieza** marca la respuesta como "ignorar": si el usuario cambia de zona antes de que llegue la respuesta, no se muestran datos de la zona anterior.

```tsx
useEffect(() => {
  let ignore = false
  request.fetcher()
    .then((data) => { if (!ignore) setResult({ request, data, error: null }) })
    .catch((err) => { if (!ignore) setResult({ request, data: null, error: getErrorMessage(err) }) })
  return () => { ignore = true }
}, [request])
```

**b) La tecla Escape en el `Modal`**: mientras está abierto, el efecto añade un "escuchador" del teclado a la ventana, y la limpieza lo quita al cerrarlo. Sin la limpieza, cada vez que se abriera se añadiría otro escuchador más.

**Dato curioso:** en desarrollo verás que cada petición sale **dos veces** en la pestaña Red (F12). No es un fallo: el modo `StrictMode` de React ejecuta los efectos dos veces a propósito, solo en desarrollo, para comprobar que la limpieza funciona. En producción sale una sola vez.

## 3. useMemo: recordar cálculos

`useMemo` guarda el resultado de un cálculo y **solo lo repite cuando cambian sus dependencias**. Sin él, el cálculo se repetiría en cada render aunque nada hubiera cambiado.

**a) Filtrar y ordenar la lista de zonas** (`HomePage`):

```tsx
const visibleSpots = useMemo(() => {
  const text = search.trim().toLowerCase()
  return spots
    .filter((spot) => spot.name.toLowerCase().includes(text))
    .sort((a, b) => a.name.localeCompare(b.name, 'es'))
}, [spots, search])
```

Solo se recalcula si cambian las zonas o el texto buscado. `localeCompare(..., 'es')` ordena bien las palabras con tildes y la ñ.

**b) Identificar la petición actual** (`useApi`): `useMemo(() => ({ fetcher, attempt }), [fetcher, attempt])` crea un objeto nuevo **solo** cuando cambia la función o se pulsa Reintentar. Ese objeto es la dependencia del `useEffect`, así que la petición se lanza justo cuando toca. Si se creara un objeto nuevo en cada render, la petición se repetiría sin parar.

Con pocas zonas el filtro es muy rápido y `useMemo` no se nota, pero la idea es que no crezca el coste cuando haya muchas (por ejemplo, con la base de datos del proyecto 6).

## 4. useCallback: recordar funciones

Cada vez que un componente se pinta, las funciones definidas dentro se crean **de nuevo**: parecen iguales, pero para React son otra función distinta. `useCallback` mantiene **la misma función** mientras no cambien sus dependencias.

Esto importa cuando la función se usa como dependencia de un efecto o se pasa como prop. Dónde lo uso:

| Dónde | Función | Por qué |
|---|---|---|
| `useSpot` y `useSpotConditions` | `() => api.getSpot(id)` | `useApi` repite la petición cuando cambia la función. Con `useCallback` solo cambia si cambia el `id` |
| `SpotDetailPage` | `closeModal` | Se pasa al `Modal` como `onCancel`, y el `Modal` la usa dentro de un `useEffect` (tecla Escape) |
| `SpotDetailPage` | `handleDelete` | Se pasa al `Modal` como `onConfirm` |
| `useApi` | `retry` | Se pasa al botón Reintentar de `ErrorMessage` |
| `useGeolocation` | `requestPosition` | Se pasa al botón "Usar mi ubicación actual" |

Ejemplo de lo que pasaría **sin** `useCallback` en `useSpot`: cada render crea una función nueva → `useApi` cree que es otra petición → la lanza → llega la respuesta y cambia el estado → nuevo render → función nueva… y así sin parar.

## 5. Custom hooks

Un custom hook es una función propia que empieza por `use` y usa otros hooks dentro. Sirve para **sacar lógica de los componentes** y reutilizarla. Los componentes quedan más cortos y solo se ocupan de pintar.

Están en `src/hooks/`.

### useApi (genérico)

Es la base de los hooks de datos. Recibe una función que pide algo a la API y gestiona los **tres estados de red**:

```ts
const { data, loading, error, retry } = useApi(api.getSpots)
```

| Devuelve | Tipo | Significado |
|---|---|---|
| `data` | `T \| null` | Éxito: los datos (el tipo `T` depende de la función: `Spot[]`, `Spot`…) |
| `loading` | `boolean` | La petición está en marcha |
| `error` | `string \| null` | Mensaje de error para el usuario |
| `errorCode` | `string \| null` | Código del error de la API (`NOT_FOUND`, `NO_MARINE_DATA`…), para tratar algunos errores de forma especial |
| `retry` | `() => void` | Repite la petición |

Es **genérico** (`useApi<T>`): el mismo hook vale para cualquier tipo de dato, y TypeScript sabe qué tipo tiene `data` en cada caso.

Cómo funciona por dentro:
1. Guarda el **resultado** de la última petición terminada, junto a la petición a la que pertenece.
2. Si ese resultado no es de la petición actual (porque ha cambiado el `id` o se ha pulsado Reintentar), `loading` es `true`.
3. Al pulsar Reintentar, `retry()` sube el número de intento, se crea una petición nueva y el efecto la lanza.

Así `loading` se **calcula** a partir del estado, en lugar de cambiarlo a mano dentro del efecto. Es lo que recomienda la documentación de React y lo que exige la regla `react-hooks/set-state-in-effect` de ESLint.

### useSpots, useSpot y useSpotConditions

Usan `useApi` para cada endpoint y devuelven los datos con un nombre claro:

| Hook | Endpoint | Devuelve | Se usa en |
|---|---|---|---|
| `useSpots()` | `GET /api/v1/spots` | `{ spots, loading, error, retry }` | `HomePage` |
| `useSpot(id)` | `GET /api/v1/spots/:id` | `{ spot, loading, error, retry }` | `SpotDetailPage` |
| `useSpotConditions(id)` | `GET /api/v1/spots/:id/conditions` | `{ conditions, loading, error, retry }` | `SpotConditionsSection` |

Gracias a ellos, la página de inicio pasa de tener tres `useState`, un `useEffect` y la gestión de errores a una sola línea:

```tsx
const { spots, loading, error, retry } = useSpots()
```

### useGeolocation (segundo custom hook, bonus)

Pide la ubicación del dispositivo (el GPS en el móvil) con la API del navegador `navigator.geolocation`:

```tsx
const { position, loading, error, requestPosition } = useGeolocation()
```

| Devuelve | Significado |
|---|---|
| `position` | `{ latitude, longitude, accuracy }` o `null`. `accuracy` es el margen de error en metros |
| `loading` | Buscando la ubicación |
| `error` | Mensaje en español según el motivo: permiso denegado, GPS desactivado, tiempo agotado o navegador sin soporte |
| `requestPosition()` | Pide la ubicación y devuelve una promesa con las coordenadas (o `null` si falla), para poder usarlas directamente: `const coords = await requestPosition()` |

Decisiones:
- **No se pide al abrir la página**, solo al pulsar el botón. El navegador muestra un aviso de permiso y es mejor que salga cuando el usuario lo ha pedido.
- `enableHighAccuracy: true` para usar el GPS en el móvil; `timeout: 10000` para no esperar más de 10 segundos; `maximumAge: 60000` para aprovechar una ubicación de hace menos de un minuto.
- El navegador **solo permite la geolocalización en HTTPS o en `localhost`**. En Vercel la app va con HTTPS, y lo comprobé en el móvil (ver [testing.md](testing.md)).

Se usa en el formulario de zonas: el botón **Usar mi ubicación actual** rellena el campo de ubicación (ver `docs/forms.md`).

### usePreferences

Lee las preferencias del Context (unidad del viento y tema) desde cualquier componente:

```tsx
const { windUnit, theme, setWindUnit, setTheme } = usePreferences()
```

Por dentro usa `useContext` y avisa con un error si se usa fuera del `PreferencesProvider`. Se explica en `docs/context.md`.

### useSpotFilters (tercer custom hook, bonus 31/12/2026)

Los filtros de Mis zonas (buscador, tipo de sitio, orden y vista de lista o mapa), **guardados en la URL**:

```
/?q=concha&tipo=playa&orden=recientes&vista=mapa
```

```tsx
const { filters, view, hasFilters, setSearch, setType, setSort, setView, clearFilters } = useSpotFilters()
```

Funciona como un `useState`, pero el valor vive en los parámetros de búsqueda de la URL (con `useSearchParams` de React Router, ver [routing.md](routing.md#parámetros-de-búsqueda-en-la-url-usesearchparams)). Así, al entrar en una zona y volver atrás, los filtros siguen puestos, y el enlace se puede guardar con los filtros.

- **Valida lo que lee:** un `?tipo=rio` u `?orden=precio` escrito a mano se ignora y se usa el valor por defecto. La URL la puede cambiar cualquiera, así que no es de fiar, igual que lo que llega a la API.
- **URL limpia:** al volver a un valor por defecto (todos los tipos, orden por nombre, lista), el parámetro se quita.
- **`clearFilters`** quita el buscador, el tipo y el orden, pero deja la vista.
- **`useMemo`** para el objeto `filters` y **`useCallback`** para las funciones: así no cambian en cada render y no se recalcula la lista sin necesidad.
- **Un fallo que salió en las pruebas:** React Router aplica los cambios de la URL como una *transición* (con poca prioridad, ver más abajo). Al pulsar "Todos" y elegir enseguida otro orden, el segundo cambio partía de la URL de antes del primero y volvía a poner `tipo=roca`. Se arregló guardando el último cambio en un `useRef` (`pending`): el siguiente cambio parte siempre de él, aunque React todavía no haya pintado el anterior. Un test lo comprueba haciendo los dos cambios dentro del mismo `act()`.

**`useRef`** es otro hook de React: guarda un valor que se mantiene entre renders, como `useState`, pero **cambiarlo no vuelve a pintar el componente**. Sirve justo para esto: recordar algo "por detrás" sin afectar a lo que se ve.

En `HomePage` se usa junto con `useGeolocation` (para ordenar por cercanía) y con dos funciones puras de `src/utils/`: `filterAndSortSpots()` (`spotFilters.ts`) y `distanceKm()` (`geo.ts`, distancia en línea recta con la fórmula del *haversine*). La ubicación **solo se pide al elegir "Más cerca de mí"**, no al abrir la página: si se llega con `?orden=cerca` en la URL, aparece un botón "Usar mi ubicación para ordenar por cercanía", porque el navegador muestra un aviso de permiso y conviene que sea a petición del usuario.

## 6. Resumen

| Hook | Para qué lo uso |
|---|---|
| `useState` | Buscador, modal de borrado, estado de las peticiones y de la ubicación |
| `useEffect` | Pedir datos a la API (con limpieza) y escuchar la tecla Escape en el modal |
| `useMemo` | Filtrar y ordenar zonas; identificar la petición actual en `useApi`; las zonas del mapa del detalle |
| `useCallback` | Funciones que son dependencias de efectos o se pasan como props |
| `useApi` | Base genérica de los tres estados de red |
| `useSpots`, `useSpot`, `useSpotConditions` | Datos de cada endpoint |
| `useGeolocation` | Ubicación del dispositivo (formulario y orden por cercanía) |
| `useSpotFilters` | Filtros de Mis zonas guardados en la URL |
| `useRef` | El último cambio de la URL que aún no se ha pintado, en `useSpotFilters` |
| `useContext` / `usePreferences` | Leer las preferencias globales (Context) |

