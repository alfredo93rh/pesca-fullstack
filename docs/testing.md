# Pruebas

En este documento recojo las pruebas que he hecho a la aplicación y los fallos que salieron de ellas, con cómo los corregí.

**Cómo probé:**
- **A mano**, en el navegador del ordenador (`npm run dev`) y en el móvil con la versión desplegada en Vercel.
- **Con pruebas automáticas en el navegador**, preparadas con ayuda de la IA con Playwright (una herramienta que abre Chrome y hace clic, escribe y comprueba resultados como lo haría una persona). Sirvieron para repasar todas las páginas en varios tamaños de pantalla y simular fallos difíciles de provocar a mano, como que Open-Meteo no responda. Esos scripts no forman parte del proyecto.
- **Comprobaciones automáticas** antes de cada subida: `npm run build` (comprueba los tipos de TypeScript y compila) y `npm run lint` (ESLint).
- **Con tests automáticos propios** (desde el 31/12/2026): `npm test` ejecuta los tests de Vitest y React Testing Library que forman parte del proyecto. Están en el [apartado 13](#13-tests-automáticos-con-vitest-y-react-testing-library-bonus-31122026).

## 1. Pruebas con datos reales

### 1.1 Mareas (30/12/2026)

**Qué probé:** que las horas de pleamar y bajamar que calcula la app a partir de Open-Meteo se parecen a las de una tabla oficial de mareas.

**Cómo:** abrí el detalle de la Playa de la Concha y lo comparé con una tabla oficial de mareas del mismo día.

| | App | Tabla oficial | Diferencia |
|---|---|---|---|
| Bajamar | 15:25 | 15:29 | 4 min |
| Pleamar | 21:50 | 21:53 | 3 min |
| Diferencia entre bajamar y pleamar | 2,40 m | 2,37 m | 3 cm |

**Resultado:** las horas y lo que sube el agua coinciden muy bien. Las alturas no: la app mostraba −1,68 m y +0,72 m, y la tabla 1,05 m y 3,42 m.

**Causa:** se miden desde puntos distintos. Open-Meteo usa el nivel medio del mar y las tablas oficiales el cero hidrográfico (aproximadamente el nivel de las mareas más bajas).

**Mejora aplicada:** en lugar de la altura, la app muestra **cuánto sube o baja el agua desde la marea anterior** ("Pleamar 21:50 · Sube 2,4 m"), que se entiende sin saber desde dónde se mide. Detalles en [design.md](design.md#81-marea).

> Nota: la tabla consultada era de la Playa de la Concha de Santander y la zona de ejemplo es la de San Sebastián. Sirve igualmente como comparación porque en el Cantábrico la marea llega casi a la misma hora a toda la costa.

### 1.2 La app desplegada, desde el móvil (30/12/2026)

**Qué probé:** la versión de producción (https://pesca-fullstack.vercel.app) en un móvil Android, con el navegador.

| Prueba | Resultado |
|---|---|
| Barra de navegación inferior y lectura de los textos | Correcto |
| Lista de previsión por horas deslizable con el dedo | Correcto |
| "Usar mi ubicación actual" (GPS) | Correcto. En local no se podía probar bien: el navegador solo permite la geolocalización en HTTPS, y en producción la app ya va por HTTPS |
| Tema oscuro y nudos guardados al cerrar y volver a abrir | Correcto (`localStorage`) |
| Crear una zona con coordenadas de interior (39,96214, -4,81353, a kilómetros del mar) | Correcto: se crea la zona, sale "Zona creada correctamente." y el detalle avisa de que "Esta ubicación no tiene datos del mar", con el botón **Corregir la ubicación** y sin "Reintentar" |

**Resultado:** todo funciona en el móvil. La prueba de interior confirma que el error `NO_MARINE_DATA` del backend llega hasta la interfaz y se muestra con un mensaje claro y una acción útil (corregir la ubicación) en lugar de un error genérico.

## 2. Pruebas funcionales

Recorrido completo por la app, en este orden (30/12/2026):

| # | Prueba | Resultado esperado | Resultado |
|---|---|---|---|
| 1 | Abrir **Mis zonas** | Las 3 zonas de ejemplo, ordenadas por nombre | Correcto |
| 2 | Buscar "cabo" | Solo "Rocas de Cabo de Gata" | Correcto |
| 3 | Buscar algo que no existe | "Ninguna zona coincide con la búsqueda." | Correcto |
| 4 | **Nueva zona** y pulsar Crear sin rellenar nada | Aviso general y error en nombre, tipo y ubicación | Correcto |
| 5 | Ubicación `95, 3` | "La latitud (primer número) debe estar entre -90 y 90." | Correcto |
| 6 | "Usar mi ubicación actual" | Rellena el campo con las coordenadas | Correcto |
| 7 | Crear la zona con datos válidos | Va al detalle con "Zona creada correctamente." y carga las condiciones | Correcto |
| 8 | **Editar** la zona | El formulario trae los datos actuales | Correcto |
| 9 | Cambiar el nombre y vaciar las notas | "Cambios guardados.", nombre nuevo y sin notas | Correcto |
| 10 | Recargar la página en `/spots/:id` | Se vuelve a ver la zona (no da 404) | Correcto |
| 11 | "Actualizado a las…" salía en la hora del navegador, mientras que la previsión y la marea van en la hora de la zona de pesca. En un navegador con otra zona horaria no coincidían (por ejemplo, 19:58 con la previsión empezando a las 21:00) | Al preparar la memoria, con un navegador en hora UTC | La hora se muestra en la zona horaria de la zona (`timezone` de la respuesta de la API). Comprobado con el navegador en UTC, Madrid y Nueva York: siempre la hora de la zona |
| 12 | Al pasar el ratón por "← Mis zonas" se subrayaba también la flecha | Revisión mía en el ordenador (30/12/2026) | Solo se subraya el texto (`group-hover:underline` en el texto) |
| 13 | En tema claro, "Actualizar" y "Editar zona" no cambiaban al pasar el ratón | "Actualizar", revisión mía; "Editar zona", revisión automática de todos los botones | El fondo al pasar el ratón era `sky-50`, el mismo color que el fondo de la página. Ahora es `sky-100` |
| 14 | Los botones no mostraban la "manita" al pasar el ratón (Borrar zona, Actualizar, botón de tema, botones del modal y del formulario) | Revisión mía (Borrar zona) y revisión automática (el resto) | Tailwind 4 deja los `<button>` con el cursor normal. Se añadió `cursor-pointer` a todos los botones |
| 15 | "Borrar zona" casi no cambiaba de color al pasar el ratón | Revisión mía, en los dos temas | Pasa de `red-600` a `red-800`, mucho más oscuro |
| 16 | El Espigón de la Malvarrosa no decía que era una zona de ejemplo, a diferencia de las otras dos | Revisión mía de la lista (31/12/2026) | Se añadió la nota "Zona de ejemplo. En el Mediterráneo la marea apenas se nota." en `server/src/data/spots.seed.ts` |
| 11 | **Borrar zona** y pulsar Escape | El modal se cierra sin borrar | Correcto |
| 12 | Borrar zona y confirmar | Vuelve a Mis zonas y la zona ya no está | Correcto |
| 13 | Abrir la dirección de la zona borrada | "No existe ninguna zona con id…" y botón para volver | Correcto |
| 14 | Abrir `/pescados` | Página 404 con la dirección que no existe | Correcto |
| 15 | **Ajustes:** nudos y tema oscuro | El viento sale en nudos y la app en oscuro | Correcto |
| 16 | Cerrar y volver a abrir | Se mantienen nudos y tema oscuro | Correcto |
| 17 | **Open-Meteo no responde** | Mensaje "No se ha podido conectar con el servicio meteorológico" y botón Reintentar; el resto de la página sigue funcionando | Correcto |
| 18 | Pulsar Reintentar cuando Open-Meteo vuelve | Se cargan las condiciones | Correcto |
| 19 | **El servidor (API) está apagado** | "El servidor no está disponible en este momento…" y Reintentar | Correcto |
| 20 | Pulsar Reintentar cuando el servidor vuelve | Se cargan las zonas | Correcto |
| 21 | Zona con coordenadas de interior | Aviso de que no hay datos del mar y botón Corregir la ubicación | Correcto (ver 1.2) |
| 22 | Errores de JavaScript durante todo el recorrido | Ninguno | Correcto |

Las pruebas 17 a 20 comprueban los **tres estados de red** (cargando, datos y error con reintentar) en los dos puntos que pueden fallar: el servidor propio y el servicio externo.

## 3. Diseño responsive

Revisé todas las páginas (Mis zonas, detalle, nueva zona, editar, ajustes y 404) en tres tamaños y con los dos temas:

| Tamaño | Ancho | Representa |
|---|---|---|
| Móvil | 360 px | Un móvil Android pequeño |
| Tablet | 768 px | Una tablet en vertical |
| Ordenador | 1280 px | Un portátil |

Tras el ajuste para el ordenador (apartado 6) añadí también 1024 px (el ancho a partir del cual cambia el diseño) y 1920 px (una pantalla grande).

En cada página comprobé:
- **Que no hay desplazamiento horizontal** (que nada se salga por los lados). Resultado: ninguna página se sale en ningún tamaño.
- **El tamaño de todo lo que se pulsa** (botones, enlaces, campos), midiendo su altura. Resultado: había varios elementos demasiado pequeños para el dedo (ver bugs 1 y 2).
- **Que se ve bien en tema claro y oscuro.**

Además lo probé en un móvil Android real (apartado 1.2).

## 4. Consola del navegador

Con las herramientas de desarrollo (F12 → Consola) abiertas durante el recorrido:

- **Ningún error de JavaScript** ni aviso de React en ninguna página, en ningún tamaño ni tema.
- Los únicos mensajes en rojo son los `404` y `400` de la pestaña Red cuando se prueba a propósito una zona que no existe o una ubicación de interior. Son las respuestas de error de la API, que la app recoge y muestra al usuario; no son fallos.
- En desarrollo cada petición sale dos veces: es el modo `StrictMode` de React, que repite los efectos a propósito para detectar errores (explicado en [hooks.md](hooks.md)). En producción sale una sola vez.

## 5. Bugs encontrados y corregidos

| # | Bug | Dónde se vio | Corrección |
|---|---|---|---|
| 1 | Los enlaces de volver ("← Mis zonas") medían 17 px de alto: costaba acertar con el dedo | Revisión responsive | Nuevo componente `BackLink` de 44 px de alto |
| 2 | Otros elementos pequeños para el dedo: el nombre de la app (28 px), el botón de tema (30 px), los enlaces de la cabecera en tablet (24 px), "Actualizar" (32 px), la ayuda desplegable del formulario (20 px) y "Comprobar en el mapa" (17 px) | Revisión responsive | Todos con `min-h-11` (44 px) |
| 3 | En la lista de zonas en 2 columnas, las tarjetas sin notas eran más bajas que su pareja y la fila quedaba desigualada | Revisión responsive (tablet y ordenador) | `h-full` en `SpotCard`: todas las tarjetas de una fila miden lo mismo |
| 4 | Los textos del índice de pesca usaban punto decimal ("12.4 km/h") y el resto de la app coma ("12,4") | Revisión del detalle | El backend escribe los números de esos textos con formato español (`toLocaleString('es-ES')`) |
| 5 | Con solo el frontend arrancado salía "Error inesperado (500)" | Desarrollo | Mensaje claro "El servidor no está disponible…" (`SERVER_UNAVAILABLE` en el cliente de la API) |
| 6 | En tema oscuro, los campos del formulario tenían el texto del mismo color que el fondo | Revisión del tema oscuro | Faltaba un espacio entre dos clases de Tailwind al unir dos textos; corregido |
| 7 | Las alturas de la marea no coincidían con las tablas oficiales | Prueba con datos reales (1.1) | Se muestra cuánto sube o baja el agua en lugar de la altura |
| 8 | El mensaje de ruta no encontrada (404) incluía los parámetros de la dirección | Comprobaciones en producción | Solo se muestra la ruta ([deployment.md](deployment.md)) |
| 9 | La API habría fallado en Vercel (`ERR_MODULE_NOT_FOUND`) por las importaciones sin `.js` | Antes de desplegar | Importaciones con `.js` en el backend ([deployment.md](deployment.md)) |
| 10 | En el ordenador la app se veía demasiado pequeña: todo en una columna de 768 px con mucho espacio vacío a los lados | Revisión del resultado en el ordenador | Diseño más ancho a partir de 1024 px (apartado 6) |

## 6. Ajuste del diseño para ordenador (30/12/2026)

**Por qué:** al revisar el resultado en el ordenador, la app se veía demasiado pequeña: todo en una columna estrecha y, en el detalle, solo 7 horas de previsión a la vista. Lo decidí sobre la marcha al comprobar los resultados; el cambio está explicado en [design.md](design.md#25-cambio-tras-revisar-el-resultado-en-el-ordenador-30122026).

**Qué comprobé después del cambio:**

| Prueba | Resultado |
|---|---|
| Ninguna página se sale por los lados a 360, 768, 1024, 1280 y 1920 px | Correcto (30 combinaciones de página y ancho) |
| Todo lo pulsable sigue midiendo 44 px o más | Correcto (salvo el enlace a Open-Meteo dentro del texto) |
| El móvil y la tablet se ven igual que antes, con las tarjetas del detalle en el mismo orden | Correcto |
| Detalle a 1280 px: índice y condiciones lado a lado, marea a todo el ancho, 24 horas de previsión a la vista sin scroll | Correcto |
| Detalle a 1920 px en tema oscuro | Correcto: el contenido queda centrado a 1152 px |
| Mis zonas en 3 columnas con tarjetas de la misma altura | Correcto |
| Formulario y Ajustes centrados a 672 px | Correcto |
| Repetir las 22 pruebas funcionales del apartado 2 | Todas correctas |
| Consola | Sin errores |

**Un ajuste durante la prueba:** en el primer intento, la tarjeta de condiciones ocupaba dos filas a la derecha del índice y de la marea, y quedaba un hueco blanco grande dentro de ella. Lo cambié para que el índice y las condiciones compartan fila y la marea vaya a todo el ancho.

## 7. Cómo repetir las pruebas

Para comprobar la app después de un cambio:

1. `npm test`, `npm run build` y `npm run lint` sin errores (los tests automáticos están en el [apartado 13](#13-tests-automáticos-con-vitest-y-react-testing-library-bonus-31122026)).
2. `npm run dev` y repetir la tabla del apartado 2 en el navegador.
3. F12 → **Consola**: sin errores en rojo.
4. F12 → modo dispositivo (`Ctrl + Shift + M`): revisar las páginas a 360 px, 768 px, 1024 px, 1280 px y 1920 px, en tema claro y oscuro.
5. Tras el `git push`, abrir https://pesca-fullstack.vercel.app en el móvil.

## 8. Carga diferida de las páginas (bonus, 30/12/2026)

Después de añadir la carga diferida ([routing.md](routing.md#7-carga-diferida-de-las-páginas-lazy-loading-bonus)), la probé con la versión de producción (`npm run build` y `npm run preview`), que es donde las páginas van en archivos separados:

| # | Prueba | Resultado |
|---|---|---|
| 1 | Abrir Mis zonas: no se descarga ninguna otra página | Correcto (pestaña Red: solo el archivo principal) |
| 2 | Abrir una zona: se descarga `SpotDetailPage` en ese momento | Correcto |
| 3 | Ir a Ajustes y volver con el botón Atrás del navegador | Correcto |
| 4 | Recargar en `/spots/:id` | Correcto |
| 5 | Abrir directamente `/spots/:id/edit` | Correcto |
| 6 | Abrir `/pescados` | Página 404 |
| 7 | Crear, editar y borrar una zona | Correcto |
| 8 | Con la red lenta (2,5 s de retraso), ir a Ajustes | Sale "Cargando página…" con la cabecera y la barra de navegación visibles, y después la página |
| 9 | Bloquear la descarga de `SpotDetailPage` y abrir una zona | Sale "No se ha podido cargar esta página…" con Reintentar, no una pantalla en blanco |
| 10 | Tras ese fallo, ir a Ajustes | Se ven los Ajustes: el aviso no se queda en las demás páginas |
| 11 | Desbloquear, volver y pulsar Reintentar | Se recarga y se ve la zona |
| 12 | Errores de JavaScript durante las pruebas 1 a 7 | Ninguno |
| 13 | `npm run build` y `npm run lint` | Sin errores |

Para repetir la prueba 8 a mano: F12 → pestaña **Red** → en el desplegable de limitación de red, elegir una conexión lenta (por ejemplo, 3G) y pulsar en Ajustes. Para la 9: en la pestaña Red, clic derecho sobre el archivo `SpotDetailPage-….js` → bloquear la URL de esa solicitud, y abrir una zona. Hay que hacerlo con `npm run build` y `npm run preview`: con `npm run dev` las páginas no van en archivos separados con ese nombre.

## 9. Documentación de la API con Swagger (bonus, 30/12/2026)

Después de añadir la especificación OpenAPI y Swagger UI ([api.md](api.md#documentación-interactiva-con-swagger-bonus)), comprobé que la especificación es correcta y que **coincide con lo que la API responde de verdad**:

| # | Prueba | Resultado |
|---|---|---|
| 1 | Validar `openapi.json` con un validador de OpenAPI (`@apidevtools/swagger-parser`) | Especificación OpenAPI 3.1 válida |
| 2 | Lanzar 16 peticiones reales (los 7 endpoints, con casos correctos y de error) y comprobar cada respuesta con su esquema de la especificación | Las 16 cumplen el esquema, y todos los códigos de respuesta están documentados |
| 3 | Repetir la prueba 2 sin permitir campos que no estén en la especificación | Correcto: la API no devuelve ningún campo sin documentar |
| 4 | Abrir `/api/docs` | Se ven los 7 endpoints, agrupados en Estado, Zonas y Condiciones |
| 5 | Try it out → Execute en `GET /spots` | Respuesta `200` con las zonas |
| 6 | Servir Swagger UI con un byte cambiado (simulando que alguien lo ha modificado en la CDN) | El navegador no lo ejecuta: avisa de que el hash no coincide (`integrity`) y la página no carga |
| 7 | Backend convertido a JavaScript y ejecutado con Node.js, como en Vercel | `/api/docs` y `/api/v1/openapi.json` responden `200` |
| 8 | Las demás rutas de la API y la 404 de la API | Sin cambios |
| 9 | `npm run build` y `npm run lint` | Sin errores |
| 10 | Abrir `/api/docs` en producción (Vercel), con Swagger UI descargado de la CDN real | Correcto: el navegador acepta los archivos (el `integrity` coincide) y se ven los 7 endpoints |
| 11 | En producción, desplegar `GET /spots/{id}/conditions` | **Fallo:** el parámetro `id` salía como "any" y no se podía escribir. Ver abajo |
| 12 | Tras corregirlo, los 4 endpoints con `{id}` muestran el parámetro y Try it out en las condiciones de la Playa de la Concha | Correcto: `id` (path, obligatorio) y respuesta `200` |

**El fallo de la prueba 11.** El parámetro `{id}` estaba definido una sola vez en `components.parameters` y se reutilizaba con `$ref` a nivel de ruta, que es válido en OpenAPI (el validador de la prueba 1 lo daba por bueno). Pero Swagger UI 5 no resuelve ese `$ref` cuando va a nivel de ruta con OpenAPI 3.1, y mostraba el parámetro como `any`, sin poder escribir el `id`. En las pruebas locales no se vio porque solo se probó `GET /spots`, que no tiene parámetros. Lo corregí escribiendo el parámetro completo en cada ruta, y desde entonces se prueban los 4 endpoints que lo usan.

Los casos de error de la prueba 2: zona inexistente (`404`), crear sin nombre y con JSON mal formado (`400`), modificar sin campos (`400`), borrar dos veces (`404`), zona de interior (`400` `NO_MARINE_DATA`) y Open-Meteo caído (`502`).

Las pruebas 1 a 3 usan herramientas instaladas solo para probar, fuera del proyecto. Si se cambia la API, conviene repetirlas para que la especificación no se quede desfasada.

## 10. Revisión de los botones al pasar el ratón (30/12/2026)

Después de los bugs 12 a 15, que vi yo al usar la app en el ordenador, revisé de forma automática **todo lo que se puede pulsar** (enlaces, botones, desplegables y opciones de Ajustes) en las 6 páginas y en los dos temas:

| Comprobación | Resultado |
|---|---|
| Al pasar el ratón sale la "manita" (`cursor: pointer`) | Correcto en todos, salvo los botones desactivados, que muestran el cursor de prohibido |
| Al pasar el ratón cambia algo (fondo, color o subrayado) | Correcto. Solo no cambian a propósito: el nombre de la app, el enlace de la página en la que estás, la opción ya elegida en Ajustes y la ayuda desplegable del formulario. Las tarjetas de las zonas cambian de sombra |
| Las 15 pruebas de la carga diferida (apartado 8), que recorren la app entera | Correctas |
| `npm run build` y `npm run lint` | Sin errores |

**Por qué los `<button>` no tenían la manita:** en Tailwind 3 todos los botones la tenían por defecto, pero Tailwind 4 lo cambió para seguir lo que hace el navegador: la manita es para los enlaces y los botones llevan el cursor normal. Por eso "Editar zona", que es un enlace con aspecto de botón, sí la tenía, y "Borrar zona", que es un `<button>`, no. Como en esta app el usuario espera la manita en todo lo que se pulsa, se añadió `cursor-pointer` a los estilos comunes de los botones (`buttonStyles.ts`) y a los dos botones que no los usan (Actualizar y el de tema).

## 11. Cabecera `X-Powered-By` (31/12/2026)

Después de desactivar la cabecera ([api.md](api.md#cabeceras-de-seguridad)):

| # | Prueba | Resultado |
|---|---|---|
| 1 | Cabeceras de `GET /api/v1/health`, `GET /api/v1/spots`, una zona, sus condiciones, `/api/docs`, `/api/v1/openapi.json` y una ruta que no existe (`404`) | Ninguna lleva `X-Powered-By` |
| 2 | Las mismas respuestas, con su código y su contenido | Sin cambios |
| 3 | Backend convertido a JavaScript y ejecutado con Node.js, como en Vercel | Sin `X-Powered-By` |
| 4 | `npm run build` y `npm run lint` | Sin errores |

Para comprobarlo a mano: `curl -I https://pesca-fullstack.vercel.app/api/v1/health` muestra las cabeceras de la respuesta. Antes aparecía `x-powered-by: Express`; ahora no.

## 12. Comprobaciones rápidas de seguridad (31/12/2026)

Tres revisiones que no dependen de la base de datos, hechas antes de la **auditoría de seguridad completa**, que se hará al terminar el proyecto 6 (tarjeta en el Backlog de Trello).

### 12.1 Dependencias con fallos conocidos (`npm audit`)

`npm audit` compara las versiones instaladas de cada librería con una base de datos pública de vulnerabilidades.

| # | Prueba | Resultado |
|---|---|---|
| 1 | `npm audit` | 2 vulnerabilidades **moderadas**: `minimatch` 11.0.22 (consumo excesivo de CPU y de memoria con ciertos patrones) y `@isaacs/nonrecursive-glob-match` 1.1.10, que usa `minimatch` |
| 2 | `npm ls minimatch` | Solo la usan **ESLint** y `typescript-eslint`, herramientas de desarrollo |
| 3 | `npm audit --omit=dev` (solo lo que va a producción) | **0 vulnerabilidades**: el fallo no llega a la app publicada |
| 4 | Arreglo: `package-lock.json` con `minimatch` 11.0.31 y `@isaacs/nonrecursive-glob-match` 1.1.14 | Cambian solo esas dos entradas del archivo |
| 5 | `npm ci`, `npm audit`, `npm run lint` y `npm run build` después del arreglo | 0 vulnerabilidades, sin errores |

**Por qué no `npm audit fix` sin más:** hace lo mismo, pero con otra versión de npm reescribe además otras partes de `package-lock.json` (los campos `libc` de las librerías que dependen del sistema), que Vercel usa para instalar las versiones correctas. Para no tocar nada más, se cambiaron solo las dos entradas afectadas.

### 12.2 Secretos en el historial de Git

Si una clave se sube por error, borrarla en un commit posterior no basta: sigue en el historial y cualquiera puede verla.

| # | Prueba | Resultado |
|---|---|---|
| 1 | **gitleaks** 8.28.0 (herramienta que busca claves, tokens y contraseñas) sobre los 24 commits | Sin hallazgos |
| 2 | Nombres de todos los archivos subidos alguna vez | Nunca se ha subido un `.env`; solo `.env.example`, con un ejemplo de `DATABASE_URL` sin datos reales |
| 3 | `.gitignore` | Ignora `.env` y `.env.*`, salvo `.env.example` |
| 4 | Variables `VITE_` (las que llegan al navegador) | Solo `VITE_API_URL`, que no es secreta |
| 5 | *Source maps* en producción (archivos `.map`, que permiten ver el código original) | No se generan |

### 12.3 Cabeceras de seguridad en producción

| # | Prueba | Resultado |
|---|---|---|
| 1 | Cabeceras de la web, de la API y de `/api/docs` antes del cambio | Estaban `Strict-Transport-Security` y ninguna `X-Powered-By`. Faltaban `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` y `Permissions-Policy` |
| 2 | CORS | La API no envía `Access-Control-Allow-Origin`, así que otra web no puede leer sus respuestas desde el navegador. Los archivos estáticos sí envían `*` (lo pone Vercel por defecto), sin riesgo porque son públicos |
| 3 | Cambio: `X-Content-Type-Options`, `X-Frame-Options` y `Referrer-Policy` en `vercel.json` ([api.md](api.md#cabeceras-de-seguridad)) | `vercel.json` válido; `npm run build` sin errores |
| 4 | Cabeceras en producción después del despliegue: la web (`/`), una ruta de React (`/spots/...`), un archivo JavaScript de `assets/`, `GET /api/v1/spots`, `/api/docs` y una ruta de la API que no existe (`404`) | Todas llevan `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` y `Referrer-Policy: strict-origin-when-cross-origin`. El JavaScript se sirve como `application/javascript`, así que `nosniff` no le afecta |
| 5 | Uso normal en producción: lista de zonas, página de una zona (que se carga aparte, con lazy loading) y Swagger UI | Todo funciona igual que antes |

### 12.4 Aviso de npm sobre los *install scripts*

Al hacer `npm ci` con el `package-lock.json` nuevo, npm mostró este aviso:

```
npm warn install-scripts 1 package has install scripts not yet covered by allowScripts:
npm warn install-scripts   esbuild@0.28.2 (postinstall: node install.js)
```

Un *install script* es un pequeño programa que trae una librería y que se ejecuta solo al instalarla. Es una vía conocida de ataque a la **cadena de suministro**: si alguien compromete una librería, puede meter código malicioso ahí y se ejecutaría en el ordenador de todo el que la instale. Por eso las versiones recientes de npm no los ejecutan hasta que se aprueban.

El script de `esbuild` (la herramienta que usa `tsx` para ejecutar el backend) solo comprueba su programa para el sistema operativo. **Se ha dejado sin aprobar**, porque no hace falta: después del aviso, `npm run dev` arrancó la API y la web sin problemas.

**Riesgo:** bajo en todos los casos, porque la app no tiene usuarios ni datos sensibles. `Content-Security-Policy` y `Permissions-Policy` quedan para la auditoría completa.

## 13. Tests automáticos con Vitest y React Testing Library (bonus, 31/12/2026)

Hasta ahora las pruebas eran a mano o con scripts de Playwright que no formaban parte del proyecto. Ahora el proyecto tiene **tests automáticos propios**: pequeños programas que usan la app y comprueban que hace lo que debe. Se ejecutan con un comando y tardan unos segundos:

```bash
npm test             # Ejecuta todos los tests una vez
npm run test:watch   # Los repite cada vez que se guarda un archivo
```

### 13.1 Herramientas

| Herramienta | Para qué sirve |
|---|---|
| **Vitest** | Ejecuta los tests y compara el resultado con lo esperado (`expect(...)`). Usa la misma configuración que Vite, así que entiende TypeScript y JSX sin configurar nada más |
| **React Testing Library** | Pinta componentes de React y los usa como una persona: busca botones por su texto, escribe en los campos, pulsa… |
| **user-event** | Simula lo que hace el usuario (clics, teclado) igual que en el navegador |
| **jest-dom** | Añade comprobaciones para la interfaz: `toBeInTheDocument()`, `toBeDisabled()`, `toHaveValue()`… |
| **jsdom** | Un navegador simulado dentro de Node, para pintar componentes sin abrir Chrome |
| **supertest** | Hace peticiones HTTP a la app de Express sin arrancar el servidor ni abrir ningún puerto |
| **Ajv** | Valida que las respuestas de la API cumplen los esquemas de la documentación OpenAPI |

La configuración está en `vitest.config.ts`. Hay dos grupos de tests, porque frontend y backend se ejecutan en sitios distintos:

- **web:** los archivos `src/**/*.test.ts(x)`, en jsdom.
- **api:** los archivos `server/**/*.test.ts`, en Node, como en Vercel.

Los tests están al lado del archivo que prueban (`SpotCard.tsx` → `SpotCard.test.tsx`), así es fácil encontrarlos. Lo que comparten varios tests está en `src/test/` y `server/src/test/`.

### 13.2 Qué se prueba

| Archivo | Tests | Qué comprueba |
|---|---|---|
| `server/src/app.test.ts` | 26 | **La API completa por HTTP**: listar, ver, crear, modificar y borrar zonas con sus códigos (200, 201, 204, 400, 404, 502), el formato común de los errores, JSON mal formado, asignación masiva, un `id` con `../`, rutas que no existen, sin `X-Powered-By`, Swagger y que cada respuesta cumple su esquema de OpenAPI |
| `server/src/validators/spot.validator.test.ts` | 24 | Cada regla de validación, campos que no son de la zona, cuerpos que no son objetos y textos de ataque guardados como texto normal |
| `server/src/services/fishingIndex.service.test.ts` | 16 | El índice de pesca: los umbrales de viento y olas, las rachas, la presión y los avisos |
| `server/src/services/tide.service.test.ts` | 8 | La marea: pleamares y bajamares, la hora entre dos horas en punto, si sube o baja, mareas pequeñas y datos que faltan |
| `server/src/services/weather.service.test.ts` | 8 | Lo que se pide a Open-Meteo, la hora actual de la zona, cómo se combinan y redondean los datos, la tendencia de la presión y los errores (zona en tierra, Open-Meteo caído, sin conexión) |
| `src/api/client.test.ts` | 8 | El cliente de API: rutas, métodos, el `id` codificado en la URL, 204 y cada tipo de error (`ApiClientError`) |
| `src/hooks/useApi.test.ts` | 5 | Los tres estados de red, "Reintentar" y que se ignora una respuesta antigua |
| `src/context/PreferencesProvider.test.tsx` | 5 | Las preferencias: valores por defecto, cambios compartidos, `localStorage`, datos guardados rotos y el error fuera del Provider |
| `src/utils/location.test.ts` | 17 | Todos los formatos de ubicación de Google Maps y sus errores |
| `src/utils/spotValidation.test.ts` | 4 | La validación del formulario, con los mismos límites que el backend |
| `src/utils/format.test.ts` | 12 | Puntos cardinales, números con coma decimal y nudos |
| `src/components/spots/SpotCard.test.tsx` | 4 | La tarjeta y la lista de zonas, y que un nombre con código (XSS) se ve como texto |
| `src/components/spots/SpotForm.test.tsx` | 7 | El formulario: errores al guardar, datos enviados, contador, GPS con y sin permiso, editar y guardando |
| `src/components/ui/Modal.test.tsx` | 6 | El modal (Escape, clic fuera, botones desactivados) y `ErrorMessage` |
| `src/pages/HomePage.test.tsx` | 4 | Mis zonas: carga, orden, buscador, lista vacía y error con reintentar |
| `src/pages/SpotDetailPage.test.tsx` | 5 | El detalle con sus condiciones, zona que no existe, zona en tierra y borrar (bien y con error) |
| `src/App.test.tsx` | 5 | Las rutas, también las que se cargan aparte (lazy loading), y la página 404 |
| **Total** | **164** | |

Con los bonus que vinieron después (apartados 14 a 17) se añadieron más tests: **en total hay 226 tests en 26 archivos** (100 del backend y 126 del frontend), y todos pasan en unos 10 segundos.

### 13.3 Cómo están hechos

**Sin internet ni servidor real.** Los tests nunca llaman a Open-Meteo ni al backend de verdad:

- En el backend, `server/src/test/openMeteo.ts` sustituye `fetch` por uno falso que contesta con datos con la misma forma que Open-Meteo. Así los tests no dependen de la conexión, dan siempre el mismo resultado y pueden probar casos difíciles de ver en la realidad: un temporal, una zona sin datos del mar o Open-Meteo caído.
- En el frontend, `mockApi()` (en `src/test/render.tsx`) hace lo mismo con nuestra API: responde según el método y la ruta (`'GET /api/v1/spots'`).
- La hora también se fija (`vi.setSystemTime`), porque el servicio del tiempo busca la hora actual de la zona.

**Cada test empieza de cero.** En `app.test.ts` la app se vuelve a cargar antes de cada test (`vi.resetModules()`), así las zonas que crea o borra uno no afectan a los demás. En el frontend, `src/test/setup.ts` limpia lo pintado, el `localStorage` y los mocks después de cada test.

**Se prueba como lo usaría una persona.** Los tests de componentes buscan los elementos por lo que se ve (`getByRole('button', { name: 'Borrar zona' })`, `getByLabelText('Nombre')`), no por clases o detalles internos. Si un test no encuentra el botón por su nombre, probablemente un lector de pantalla tampoco: los tests revisan también la accesibilidad.

**La documentación de la API también se prueba.** `server/src/test/contract.ts` valida cada respuesta real con su esquema de `openapi.ts` usando Ajv, y comprueba que la API no devuelve ningún campo que la documentación no explique. Si alguien cambia la API y se olvida de Swagger (o al revés), los tests fallan.

### 13.4 Comprobación de que los tests detectan fallos

Un test que siempre pasa no sirve para nada. Para comprobar que estos sí detectan errores, se estropeó la app a propósito, de una en una, y se miró que algún test fallara:

| Cambio a propósito | Test que falló |
|---|---|
| Añadir un campo obligatorio inventado al esquema `SpotConditions` y cambiar el tipo de `airTemperature` en `openapi.ts` | "devuelve las condiciones… con el formato documentado" |
| Devolver un campo de más en las condiciones | "no devuelve ningún campo que no esté en la documentación OpenAPI" |
| Quitar `app.disable('x-powered-by')` | "no envía la cabecera X-Powered-By" |

Después se deshizo cada cambio y todos los tests volvieron a pasar.

### 13.5 Para el proyecto 6

Los tests de `app.test.ts` son la **red de seguridad de la migración a PostgreSQL**. Prueban la API desde fuera, por HTTP, sin saber cómo se guardan las zonas por dentro. Cuando el repositorio en memoria se cambie por uno con base de datos, tienen que seguir pasando sin tocarlos. Si alguno falla, la migración ha cambiado algo que el frontend notaría.

Lo único que habrá que adaptar es cómo empieza cada test con los datos de ejemplo: ahora basta con volver a cargar la app; con la base de datos habrá que vaciarla y rellenarla antes de cada test (con una base de datos solo para los tests, nunca la de producción).

### 13.6 Cuándo se ejecutan

- A mano, con `npm test`, antes de cada `git push`, igual que `npm run build` y `npm run lint`.
- **No** se ejecutan en Vercel: el despliegue solo hace `npm run build`. Un paso más sería que GitHub los ejecute solo en cada push (GitHub Actions), pero de momento no hace falta.
- `npm run build` comprueba también los tipos de los archivos de tests: un test con un error de TypeScript impide compilar, igual que el resto del código.

## 14. Mejores horas del día (bonus, 31/12/2026)

El cálculo está explicado en [design.md](design.md#82-mejores-horas-del-día-bonus-31122026).

### 14.1 Tests automáticos nuevos

| Archivo | Tests | Qué comprueba |
|---|---|---|
| `server/src/services/sun.service.test.ts` | 5 | Amanecer y atardecer en Donostia (verano e invierno), Cabo de Gata y Sídney, con un margen de 3 minutos respecto a la librería de astronomía *astral* de Python, y que no se devuelven en el sol de medianoche ni en la noche polar |
| `server/src/services/bestHours.service.test.ts` | 13 | La puntuación de cada factor por separado (mar y viento, marea subiendo, amanecer y atardecer, presión, lluvia, límites de 0 a 5), las presiones de las horas anteriores, las franjas, el listón cuando casi todo el día es bueno, el máximo de 3 franjas, "aceptable" cuando no hay nada mejor y ninguna con temporal |
| `server/src/app.test.ts` | +1 | La respuesta de condiciones trae el amanecer y el atardecer de hoy y mañana y franjas que no empiezan antes de la hora actual. Los tests de contrato con OpenAPI ya cubren los campos nuevos |
| `src/components/conditions/BestHoursCard.test.tsx` | 6 | La tarjeta (franjas, valoración, motivos, "mañana", sin horas buenas, atardecer y amanecer por orden) y las horas con borde verde en la previsión |
| `src/utils/format.test.ts` | +1 | `formatRelativeHour` |
| `src/pages/SpotDetailPage.test.tsx` | (ampliado) | El detalle muestra la tarjeta "Mejores horas para pescar" |

**El contrato de tipos funcionó:** al añadir `bestHours` y `daylight` a la respuesta, fallaron solos dos avisos antes de escribir ningún test nuevo. TypeScript marcó los datos de ejemplo del frontend (`src/test/conditions.ts`) porque les faltaban los campos obligatorios, y el test "no devuelve ningún campo que no esté en la documentación OpenAPI" falló hasta que se documentaron en `openapi.ts`.

### 14.2 Pruebas en el navegador

Con el simulador de Open-Meteo (marea de 3,4 m, viento flojo y presión bajando poco a poco), en el ordenador (1280 px) y en el móvil (390 px), tema claro y oscuro:

| # | Prueba | Resultado |
|---|---|---|
| 1 | Tarjeta "Mejores horas para pescar" en el detalle | Aparece después del índice y las condiciones, con dos franjas: 14:00 – 18:00 (muy buena: marea subiendo, atardecer y presión bajando) y mañana 09:00 – 10:00 (amanecer) |
| 2 | Primera versión: todas las horas con 3 puntos o más | Con un día tan tranquilo salían 18 de 24 horas marcadas en verde: no servía para decidir. Se añadió la regla de "como mucho un punto menos que la mejor y, si son más de 8 horas, solo las de más puntos" |
| 3 | Orden de los motivos | En una franja salía "Amanecer" antes que "Mar y viento tranquilos". Ahora siempre van en el mismo orden |
| 4 | Amanecer y atardecer | Al principio salía "Amanecer mañana 08:40 · Atardecer 17:41". Se ordenaron por hora: "Atardecer 17:41 · Amanecer mañana 08:40" |
| 5 | Previsión por horas | Las horas de las franjas tienen borde verde y "Buena hora", y aparece la leyenda |
| 6 | Móvil y tema oscuro | Las franjas van una debajo de otra y las etiquetas se leen bien |
| 7 | Consola del navegador | Sin errores |

## 15. Animaciones (bonus, 31/12/2026)

Las animaciones están explicadas en [components.md](components.md#10-animaciones-bonus-31122026).

### 15.1 Tests automáticos nuevos

| Archivo | Tests | Qué comprueba |
|---|---|---|
| `src/components/ui/animations.test.tsx` | 4 | Cada elemento lleva su animación (tarjetas en cascada con el tope de 300 ms, modal, error y carga) y **ninguna** clase `animate-` va sin `motion-safe:` |
| `src/utils/motion.test.ts` | 2 | `prefersReducedMotion()` y `scrollBehavior()` con y sin "reducir movimiento", y en un navegador sin `matchMedia` |

jsdom no pinta ni anima nada, así que los tests comprueban las clases. Que la animación se ve de verdad se comprobó en Chrome.

### 15.2 Pruebas en el navegador

Con Playwright se leyó la animación que Chrome aplica a cada elemento (`getComputedStyle(elemento).animationName`), con la preferencia del sistema normal y con **reducir movimiento** activado (Playwright puede simularla), en el móvil (390 px) y en el ordenador (1280 px):

| Elemento | Normal | Reducir movimiento |
|---|---|---|
| Cambio de página | `fade-in` | Ninguna |
| Tarjetas de Mis zonas | `fade-up`, con 0, 50 y 100 ms de retraso | Ninguna |
| Tarjetas del detalle | `fade-up`, con 0, 60, 120, 180 y 240 ms de retraso | Ninguna |
| Modal en el móvil | `slide-up` (y el fondo `fade-in`) | Ninguna |
| Modal en el ordenador | `pop-in` (y el fondo `fade-in`) | Ninguna |
| Consola del navegador | Sin errores | Sin errores |

También se revisó a ojo que las animaciones son suaves y que no tapan ni retrasan nada: se puede pulsar una tarjeta mientras aparece.

## 16. Mapa con Leaflet y OpenStreetMap (bonus, 31/12/2026)

Los mapas están explicados en [components.md](components.md#11-mapas-bonus-31122026) y en [forms.md](forms.md#34-elegir-en-el-mapa-bonus-31122026).

### 16.1 Tests automáticos nuevos

`src/components/map/maps.test.tsx`, 6 tests. jsdom no tiene tamaño de pantalla ni dibuja, así que Leaflet no puede funcionar ahí de verdad (no se puede tocar un punto del mapa). Los tests sustituyen los mapas por componentes falsos que hacen lo mismo que el usuario, con `vi.mock`, y prueban lo que hace la app con el punto elegido:

| Test | Qué comprueba |
|---|---|
| El mapa del formulario empieza cerrado | Se abre con "Elegir en el mapa" y `aria-expanded` cambia |
| El punto elegido rellena la ubicación | El campo se rellena y la zona se envía con esas coordenadas |
| Lo escrito en el campo aparece en el mapa | Y si no se entiende, el mapa no marca nada |
| Lista y mapa en Mis zonas | El cambio de vista, `aria-pressed` y que el buscador filtra también las zonas del mapa |
| `?vista=mapa` | Abre directamente el mapa |
| Búsqueda sin resultados | Muestra el mensaje en lugar de un mapa vacío |

### 16.2 Pruebas en el navegador

El mapa real se probó en Chrome con Playwright. Como desde el entorno de pruebas no se puede llegar a OpenStreetMap, las imágenes del mapa se sustituyeron por una imagen fija (Playwright puede responder él mismo a esas peticiones). Leaflet funciona exactamente igual; solo cambia el dibujo del fondo.

| # | Prueba | Resultado |
|---|---|---|
| 1 | Abrir Mis zonas en vista de lista | No se descarga Leaflet |
| 2 | Pulsar **Mapa** | La URL pasa a `/?vista=mapa`, se descarga Leaflet, aparecen las 3 chinchetas y "© OpenStreetMap" |
| 3 | Tocar una chincheta y "Ver zona →" | Se abre el cartel con el nombre y el enlace lleva al detalle |
| 4 | Detalle de una zona | Mapa con una chincheta |
| 5 | Desplazar la página con el mapa debajo de la cabecera | La cabecera queda por encima del mapa (con `isolate`) |
| 6 | Volver atrás desde la zona | Sigue en vista de mapa; **Lista** quita `?vista` de la URL |
| 7 | Formulario: **Elegir en el mapa** y tocar el mapa | El campo de ubicación se rellena y aparece la chincheta |
| 8 | Arrastrar la chincheta | Cambian las coordenadas del campo |
| 9 | Pegar unas coordenadas con el mapa abierto | El mapa se mueve hasta ellas: la chincheta queda en el centro exacto |
| 10 | Crear la zona elegida con el mapa | Se guarda con esas coordenadas |
| 11 | Móvil (390 px) y tema oscuro | El mapa se ve con los colores invertidos y la atribución se lee |
| 12 | Consola del navegador | Sin errores |

**Ajuste tras la prueba:** en el mapa de Mis zonas, la chincheta de la zona más al norte quedaba pegada al borde de arriba, porque la chincheta se dibuja por encima del punto. Se dio más margen arriba al encuadrar (60 px en lugar de 40).

**Zoom con la rueda del ratón (31/12/2026):** en la primera versión la rueda estaba desactivada y solo se podía hacer zoom con + y −. Al probarlo me resultó incómodo y se activó. Comprobado en Chrome:

| Prueba | Resultado |
|---|---|
| Rueda hacia delante y hacia atrás con el ratón sobre el mapa de Mis zonas | Acerca (zoom 6 → 9) y aleja (9 → 5) |
| Lo mismo en el mapa del detalle | 13 → 16 y 16 → 12 |
| Rueda sobre el mapa del formulario | Acerca (13 → 16) y la ubicación del campo no cambia |
| Rueda con el ratón fuera del mapa | La página se desplaza con normalidad |
| Consola | Sin errores |

## 17. Filtros y ordenación de zonas (bonus, 31/12/2026)

Los filtros están explicados en [components.md](components.md#filtros-de-mis-zonas-bonus-31122026) y el custom hook en [hooks.md](hooks.md#usespotfilters-tercer-custom-hook-bonus-31122026).

### 17.1 Tests automáticos nuevos

| Archivo | Tests | Qué comprueba |
|---|---|---|
| `src/utils/spotFilters.test.ts` | 7 | Sin filtros por nombre, buscador sin mayúsculas ni tildes, filtro por tipo combinado con el buscador, más recientes, por cercanía con la distancia, "más cerca" sin ubicación y `normalizeText` |
| `src/utils/geo.test.ts` | 3 | Distancias conocidas (Donostia-Bilbao 77 km, Donostia-Madrid 352 km), el mismo punto y los dos sentidos, y el texto "a 850 m", "a 3,2 km", "a 77 km" |
| `src/hooks/useSpotFilters.test.tsx` | 6 | Valores por defecto, leer la URL, ignorar valores desconocidos, cada cambio en la URL y URL limpia, **dos cambios seguidos que no se pisan** y "Quitar filtros" sin tocar la vista |
| `src/pages/HomePage.test.tsx` | +6 | Filtro por tipo con el contador, más recientes, más cerca con GPS simulado (desde Bilbao) y sus distancias, sin permiso de ubicación, llegar con `?orden=cerca` sin pedir la ubicación sola y "Quitar filtros" |
| `src/components/spots/SpotCard.test.tsx` | +2 | La distancia en la tarjeta |

### 17.2 Pruebas en el navegador

Con Playwright, simulando que el usuario está en Bilbao (Playwright puede dar una ubicación falsa al navegador):

| # | Prueba | Resultado |
|---|---|---|
| 1 | Pulsar **Roca** | Solo Rocas de Cabo de Gata, "1 de 3 zonas" y `?tipo=roca` en la URL |
| 2 | Pulsar **Todos** y ordenar por **Más cerca de mí** | Primera versión: volvía a aparecer `tipo=roca` en la URL. Era el fallo de los cambios seguidos (ver [hooks.md](hooks.md#usespotfilters-tercer-custom-hook-bonus-31122026)); corregido con `useRef` y con un test que lo comprueba |
| 3 | Más cerca de mí, después del arreglo | Concha (a 77 km), Malvarrosa (a 475 km) y Cabo de Gata (a 730 km) |
| 4 | Buscar "playa" con ese orden | Solo la Concha, con `q=playa` en la URL |
| 5 | Entrar en la zona y volver atrás | El buscador y el orden siguen puestos |
| 6 | Pasar a **Mapa** | Una chincheta: el mapa respeta los filtros |
| 7 | **Quitar filtros** | La URL queda en `/?vista=mapa` y vuelven las 3 chinchetas |
| 8 | Móvil (390 px) y tablet (768 px), claro y oscuro | Sin desbordamiento horizontal. **Ajustes:** en el ordenador el desplegable cortaba "Más cerca de mí" (se le dio un ancho mínimo) y en el móvil los botones Lista y Mapa ocupan ahora todo el ancho |
| 9 | Consola del navegador | Sin errores |

## 18. Comprobación en producción de los bonus (31/12/2026)

Después del `git push` (commit `0d9b119`), con el despliegue de Vercel ya listo:

| # | Prueba | Resultado |
|---|---|---|
| 1 | GitHub tiene exactamente los mismos archivos que la versión probada | Sin diferencias |
| 2 | `GET /api/v1/spots/...0002` | El Espigón de la Malvarrosa ya tiene la nota "Zona de ejemplo…" y las tres cabeceras de seguridad |
| 3 | `GET /api/v1/openapi.json` | Incluye los esquemas nuevos `BestHours`, `BestHoursWindow` y `Daylight` |
| 4 | Detalle de la Playa de la Concha con datos reales (olas de 4,2 m) | Mapa real de OpenStreetMap con la chincheta; "Mejores horas" dice que no hay buenas horas, porque el mar está mal todo el día: correcto |
| 5 | Detalle del Espigón de la Malvarrosa (olas de 0,2 m) | Dos franjas buenas: 15:00 – 18:00 (atardecer y presión bajando) y mañana 07:00 – 10:00 (amanecer), con borde verde en la previsión |
| 6 | Mis zonas en vista de mapa | Las 3 chinchetas sobre el mapa real, con el encuadre de toda la península; al tocar una sale su cartel con "Ver zona →" |
| 7 | Formulario: escribir unas coordenadas y abrir el mapa | El mapa real se abre centrado en ellas, con la chincheta |
