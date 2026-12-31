# Pruebas

En este documento recojo las pruebas que he hecho a la aplicación y los fallos que salieron de ellas, con cómo los corregí.

**Cómo probé:**
- **A mano**, en el navegador del ordenador (`npm run dev`) y en el móvil con la versión desplegada en Vercel.
- **Con pruebas automáticas en el navegador**, preparadas con ayuda de la IA con Playwright (una herramienta que abre Chrome y hace clic, escribe y comprueba resultados como lo haría una persona). Sirvieron para repasar todas las páginas en varios tamaños de pantalla y simular fallos difíciles de provocar a mano, como que Open-Meteo no responda. Esos scripts no forman parte del proyecto.
- **Comprobaciones automáticas** antes de cada subida: `npm run build` (comprueba los tipos de TypeScript y compila) y `npm run lint` (ESLint).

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

1. `npm run build` y `npm run lint` sin errores.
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
