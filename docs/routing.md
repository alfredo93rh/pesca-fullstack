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
| `useNavigate()` | En el código | Navegar desde JavaScript, por ejemplo, ir al detalle después de guardar una zona (se usará en el formulario) |

**Navegación adaptada al dispositivo** (diseño *mobile-first*):

- **En móvil:** barra fija en la parte inferior, con botones grandes, cómoda para usar con el pulgar.
- **En pantallas medianas y grandes** (a partir del punto de corte `md` de Tailwind): la barra inferior se oculta y los enlaces aparecen en la cabecera.

En "Mis zonas" se usa la opción `end` para que solo se marque como activa en `/` exacta, y no en todas las rutas que empiezan por `/`.

## 5. Página 404

`NotFoundPage` se muestra en cualquier ruta que no exista, por ejemplo `/pescados`. Enseña la dirección que se ha pedido (con el hook `useLocation()`) y un botón para volver al inicio.

Hay un segundo caso de "no encontrado": una ruta válida con un `id` que no existe, como `/spots/no-existe`. Ahí la ruta sí es correcta, pero la API responde `404`, y la página de detalle muestra el mensaje de error de la API con un enlace para volver.

## 6. Rutas en producción

En Vercel, si alguien abre directamente una dirección como `/spots/abc123` o recarga la página en ella, el servidor tiene que devolver la aplicación (`index.html`) para que React Router se encargue de la ruta. Esto se configurará en el despliegue (ver `deployment.md`).
