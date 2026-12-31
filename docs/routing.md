# Rutas y navegación

La aplicación usa **React Router 8** en modo declarativo: las rutas se definen con componentes (`<Routes>` y `<Route>`) dentro de `src/App.tsx`.

## 1. Cómo funciona

- En `src/main.tsx`, toda la aplicación está envuelta en `<BrowserRouter>`, que lee la URL del navegador.
- En `src/App.tsx`, `<Routes>` decide qué página mostrar según la URL.
- Al navegar con los enlaces de React Router (`<Link>` y `<NavLink>`), **la página no se recarga**: React solo cambia el contenido. Por eso la navegación es instantánea. Es lo que se llama una *SPA* (*Single Page Application*, aplicación de una sola página).

## 2. Mapa de rutas

| Ruta | Página | Descripción |
|---|---|---|
| `/` | `HomePage` | Lista de mis zonas de pesca |
| `/spots/new` | `SpotFormPage` | Formulario para crear una zona |
| `/spots/:id` | `SpotDetailPage` | Detalle de una zona: condiciones, previsión e índice de pesca |
| `/spots/:id/edit` | `SpotFormPage` | Formulario para editar una zona |
| `/settings` | `SettingsPage` | Preferencias: unidades y tema |
| `*` | `NotFoundPage` | Página 404 para cualquier otra ruta |

```tsx
<Routes>
  <Route element={<Layout />}>
    <Route index element={<HomePage />} />
    <Route path="spots/new" element={<SpotFormPage />} />
    <Route path="spots/:id" element={<SpotDetailPage />} />
    <Route path="spots/:id/edit" element={<SpotFormPage />} />
    <Route path="settings" element={<SettingsPage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Route>
</Routes>
```

### Detalles

- **`index`** es la ruta por defecto de su padre, es decir, `/`.
- **`:id`** es un **parámetro de ruta**: una parte variable de la URL. En `/spots/abc123`, el `id` vale `abc123`. La página lo lee con el hook `useParams()`:

  ```tsx
  const { id } = useParams()
  ```

- **`/spots/new` va antes que `/spots/:id`** en el código para que se lea mejor, aunque React Router ya da prioridad a las rutas fijas sobre las que tienen parámetros. Así `new` nunca se confunde con un `id`.
- **Una misma página para dos rutas:** `SpotFormPage` sirve para crear y para editar. Si en la URL hay `:id`, está editando; si no, está creando.
- **`*`** coincide con cualquier ruta que no encaje con las anteriores, y muestra la página 404.

## 3. Rutas anidadas y `Layout`

Todas las rutas están dentro de una ruta "padre" que solo tiene `element={<Layout />}`, sin `path`. Esto hace que todas las páginas compartan la misma estructura:

```
┌──────────────────────────────┐
│ Cabecera (nombre de la app)  │
├──────────────────────────────┤
│                              │
│   <Outlet />                 │  ← aquí se pinta la página de la ruta actual
│                              │
├──────────────────────────────┤
│ Mis zonas│Nueva zona│Ajustes │  ← navegación inferior (solo en móvil)
└──────────────────────────────┘
```

`<Outlet />` es el "hueco" donde React Router coloca la página que corresponde a la URL. Así la cabecera y la navegación se escriben una sola vez.

## 4. Navegación

| Elemento | Dónde | Uso |
|---|---|---|
| `<NavLink>` | Barras de navegación | Como `<Link>`, pero sabe si su ruta es la actual (`isActive`) para resaltarla |
| `<Link>` | En el contenido | Enlaces normales: a una zona, a editarla, a crear una nueva… |
| `useNavigate()` | En el código | Navegar desde JavaScript, por ejemplo, ir al detalle después de guardar una zona |

**Navegación adaptada al dispositivo** (diseño *mobile-first*):

- **En móvil:** barra fija en la parte inferior, con botones grandes, cómoda para usar con el pulgar.
- **En pantallas medianas y grandes** (a partir del punto de corte `md` de Tailwind): la barra inferior se oculta y los enlaces aparecen en la cabecera.

En "Mis zonas" se usa la opción `end` para que solo se marque como activa en `/` exacta, y no en todas las rutas que empiezan por `/`.

### Parámetros de búsqueda en la URL (`useSearchParams`)

Además de la ruta, la URL puede llevar **parámetros de búsqueda**: lo que va detrás de `?`. Mis zonas los usa para guardar cómo está viendo el usuario la lista:

| Parámetro | Ejemplo | Qué guarda |
|---|---|---|
| `vista` | `/?vista=mapa` | Ver las zonas en el mapa en lugar de en la lista (bonus "Mapa") |
| `q` | `/?q=concha` | El texto del buscador (bonus "Filtros") |
| `tipo` | `/?tipo=playa` | Solo las zonas de ese tipo: `playa`, `espigon` o `roca` |
| `orden` | `/?orden=recientes` | El orden: `recientes` o `cerca` (por nombre, si no está) |

Se leen y se cambian con el hook `useSearchParams()` de React Router, que funciona como `useState` pero guarda el valor en la URL. En Mis zonas se usa a través de un custom hook propio, `useSpotFilters` ([hooks.md](hooks.md#usespotfilters-tercer-custom-hook-bonus-31122026)). Ventajas frente a `useState`:

- **Al volver atrás** desde una zona se vuelve a la misma vista, porque la vista va en la dirección.
- **Se puede guardar o compartir** el enlace con la vista ya elegida.

Al cambiar de vista se usa `{ replace: true }`, para que cada cambio no cree una entrada nueva en el historial: el botón "atrás" del navegador lleva a la página anterior, no a la vista anterior. Los valores que no se conocen (`?vista=otra`) se ignoran y se muestra la lista.

## 5. Página 404

`NotFoundPage` se muestra en cualquier ruta que no exista, por ejemplo `/pescados`. Enseña la dirección que se ha pedido (con el hook `useLocation()`) y un botón para volver al inicio.

Hay un segundo caso de "no encontrado": una ruta válida con un `id` que no existe, como `/spots/no-existe`. Ahí la ruta sí es correcta, pero la API responde `404`, y la página de detalle muestra el mensaje de error de la API con un enlace para volver.

## 6. Rutas en producción

En Vercel, si alguien abre directamente una dirección como `/spots/abc123` o recarga la página en ella, el servidor tiene que devolver la aplicación (`index.html`) para que React Router se encargue de la ruta. Se resuelve con la regla SPA de `vercel.json`, que devuelve `index.html` para cualquier dirección que no sea un archivo ni empiece por `/api` (ver `deployment.md`).

## 7. Carga diferida de las páginas (lazy loading, bonus)

> Mejora añadida después de la entrega (30/12/2026).

### 7.1 Qué es

Al compilar (`npm run build`), Vite junta todo el código del frontend en archivos de JavaScript. Sin carga diferida, **todas las páginas** van en el mismo archivo, y el navegador lo descarga entero al abrir la app aunque el usuario solo mire la lista de zonas.

Con **carga diferida** (*lazy loading*), cada página va en su propio archivo y **se descarga solo la primera vez que se entra en ella**. La primera carga es más ligera, y el resto se pide cuando hace falta.

### 7.2 Cómo se hace

**1. `React.lazy` en `App.tsx`.** En lugar de importar la página normal, se le pasa a `lazy` una función que la importa con `import()`:

```tsx
const SpotDetailPage = lazy(() =>
  import('./pages/SpotDetailPage').then((module) => ({ default: module.SpotDetailPage })),
)
```

- `import()` con paréntesis es una **importación dinámica**: no se hace al arrancar, sino cuando se llama a la función. Vite lo detecta y crea un archivo aparte para esa página.
- `lazy` solo llama a esa función la primera vez que React tiene que pintar la página.
- `React.lazy` necesita que el archivo tenga un `export default`. Mis páginas usan exportaciones con nombre (`export function SpotDetailPage`), así que con `.then()` se convierte la exportación con nombre en la `default`, sin cambiar las páginas.

Se cargan así el detalle, el formulario, los Ajustes y la 404. **Mis zonas se carga normal**, porque es la página de inicio y la que se abre casi siempre: si fuera diferida, al entrar en la app habría que esperar a una segunda descarga.

**2. `Suspense` en el `Layout`.** Mientras se descarga una página, React necesita saber qué mostrar en su lugar. Eso lo decide `<Suspense>`:

```tsx
<PageErrorBoundary key={pathname}>
  <Suspense fallback={<Loader message="Cargando página…" />}>
    <Outlet />
  </Suspense>
</PageErrorBoundary>
```

Está alrededor del `<Outlet />`, así que mientras llega la página solo cambia el contenido: **la cabecera y la barra de navegación no desaparecen**. Con una conexión normal la descarga es casi instantánea y el indicador ni se llega a ver.

**3. `PageErrorBoundary` por si falla la descarga.** Una página diferida se descarga al entrar en ella, y esa descarga puede fallar:

- No hay conexión en ese momento.
- La app se ha actualizado en Vercel mientras el usuario la tenía abierta: cada versión tiene sus archivos con un nombre distinto (`SpotDetailPage-CXja6ApO.js`), y el de la versión anterior puede que ya no exista.

Sin hacer nada, React lanzaría un error y la pantalla se quedaría **en blanco**. `PageErrorBoundary` es una **barrera de errores** (*error boundary*): recoge el error y muestra "No se ha podido cargar esta página…" con un botón **Reintentar** que recarga la app. Dos detalles:

- Tiene que ser un **componente de clase** (`class … extends Component`): React todavía no permite crear barreras de errores con funciones y hooks.
- Lleva `key={pathname}`: al cambiar de página, React la crea de nuevo y el error desaparece. Si falla una página, se puede ir a otra sin recargar.

### 7.3 Resultado

| | Antes | Después |
|---|---|---|
| JavaScript al abrir la app | 290,9 kB (91,8 kB comprimido) | 269,5 kB (85,8 kB comprimido) |
| Detalle de zona | Dentro del archivo principal | `SpotDetailPage`, 12,5 kB, al abrir una zona |
| Formulario | Dentro del archivo principal | `SpotFormPage`, 9,6 kB, al crear o editar |
| Ajustes y 404 | Dentro del archivo principal | 1,6 kB y 0,7 kB, al entrar en ellas |

La primera carga baja unos **21 kB (un 7 %)**. Es una mejora pequeña, y lo esperado: la app tiene pocas páginas y casi todo el peso es de React y React Router, que hacen falta siempre. La ventaja se notará más a medida que la app crezca (el mapa, el diario de capturas…): cada página nueva no hará más pesada la primera carga.

**Así fue con el mapa (31/12/2026):** Leaflet, la librería de mapas, ocupa 153 kB (45 kB comprimido) y su CSS 15 kB, más que todas las páginas juntas. Los componentes de mapa también se cargan con `React.lazy` (`src/components/map/index.ts`), así que Leaflet **solo se descarga la primera vez que se abre un mapa**: no al entrar en la app ni al ver la lista de zonas. Ver [components.md](components.md#11-mapas-bonus-31122026).

Las pruebas están en [testing.md](testing.md#8-carga-diferida-de-las-páginas-bonus-30122026).

