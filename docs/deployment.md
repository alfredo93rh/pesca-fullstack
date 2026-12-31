# Despliegue

En este documento explico cómo se despliega la aplicación en **Vercel**: frontend y API juntos en un único proyecto, conectado al repositorio de GitHub.

## 1. Cómo funciona en Vercel

```
                       Vercel (pesca-fullstack.vercel.app)
                ┌─────────────────────────────────────────────┐
Navegador ───>  │  /api/...  ──>  Función  api/index.ts        │ ──> Open-Meteo
                │                  (Express: server/src/app.ts)│
                │  cualquier otra ruta ──> dist/index.html     │
                │                  (React, ya compilado)       │
                └─────────────────────────────────────────────┘
```

- **Frontend:** Vercel detecta que es un proyecto de Vite, ejecuta `npm run build` y sirve la carpeta `dist/` (HTML, CSS y JavaScript ya compilados) desde su CDN, repartida por servidores de todo el mundo.
- **API:** cada archivo de la carpeta `api/` se convierte en una **función** de Vercel: un pequeño servidor que se arranca cuando llega una petición y se apaga cuando no se usa. `api/index.ts` no crea nada nuevo: exporta la misma aplicación de Express que se usa en local.
- **Misma dirección para los dos:** el frontend llama a `/api/v1/...` igual en desarrollo (gracias al proxy de Vite) que en producción. Por eso no hace falta configurar CORS ni la variable `VITE_API_URL`.

### 1.1 Local frente a Vercel

| | En local (`npm run dev`) | En Vercel |
|---|---|---|
| Frontend | Servidor de Vite en `localhost:5173` | Archivos de `dist/` en la CDN |
| Quién arranca Express | `server/src/index.ts` con `app.listen(3000)` | Vercel, a través de `api/index.ts` |
| Cómo llega `/api` a Express | Proxy de Vite (`vite.config.ts`) | Regla de `vercel.json` |
| Código de la API | `server/src/app.ts` | El mismo `server/src/app.ts` |

## 2. Archivos de configuración

### 2.1 `api/index.ts`

```ts
import { app } from '../server/src/app.js'
export default app
```

Vercel llama a la aplicación de Express con cada petición. Toda la lógica (rutas, controladores, servicios) es la misma que en local.

### 2.2 `vercel.json`

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "regions": ["cdg1"],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
      ]
    }
  ],
  "rewrites": [
    { "source": "/api/(.*)", "destination": "/api" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

- **Primera regla:** todas las peticiones que empiezan por `/api/` van a la función `api/index.ts`. Express recibe la dirección original (`/api/v1/spots/...`) y decide qué ruta responde, igual que en local.
- **Segunda regla (SPA):** cualquier otra dirección devuelve `index.html`. Es necesaria porque la app es una **SPA** (Single Page Application): solo hay un HTML y es React Router quien decide qué página mostrar. Sin esta regla, si alguien abre directamente `/spots/abc` o recarga la página, Vercel buscaría un archivo `spots/abc` que no existe y daría un 404 de Vercel en lugar de nuestra página. Los archivos que sí existen (el CSS y el JavaScript de `dist/assets/`) se sirven antes de aplicar las reglas.
- El orden importa: Vercel usa la **primera** regla que coincide, por eso la de `/api` va antes.
- **`regions: ["cdg1"]`:** la función se ejecuta en París, la región más cercana a España. Por defecto sería en Washington, y cada petición tardaría más.
- **`headers` (añadido el 31/12/2026):** tres cabeceras de seguridad que Vercel añade a **todas** las respuestas, tanto de la web como de la API. Se explican en [api.md](api.md#cabeceras-de-seguridad). Solo existen en Vercel: en local (`npm run dev`) no aparecen, porque ni Vite ni Express leen este archivo.

### 2.3 Importaciones con `.js` en el backend

En el backend las importaciones entre archivos llevan la extensión `.js`, aunque los archivos sean `.ts`:

```ts
import { app } from './app.js'
```

Parece raro, pero es lo correcto para Node.js con módulos ES (`"type": "module"` en `package.json`). En Vercel, cada archivo `.ts` se convierte en `.js` por separado y luego Node.js los ejecuta. Node.js, a diferencia de Vite, no añade la extensión por su cuenta: con `import './app'` buscaría un archivo llamado exactamente `app`, no lo encontraría y la función fallaría con el error `ERR_MODULE_NOT_FOUND`. TypeScript entiende que `./app.js` se refiere a `app.ts`, y `tsx` (el que se usa en local) también.

En local funcionaba sin la extensión porque `tsx` es más permisivo. Lo cambié antes de desplegar y lo comprobé convirtiendo el backend a JavaScript sin agruparlo (como hace Vercel) y ejecutándolo con Node.js.

## 3. Variables de entorno

No hace falta configurar ninguna para que la app funcione:

| Variable | ¿Hace falta en Vercel? | Por qué |
|---|---|---|
| `PORT` | No | En Vercel no se usa `app.listen()`; el puerto lo gestiona Vercel |
| `OPEN_METEO_FORECAST_URL`, `OPEN_METEO_MARINE_URL` | No | Tienen valor por defecto en `server/src/config/env.ts`. Solo sirven para usar otras direcciones (por ejemplo, un servidor de pruebas) |
| `OPEN_METEO_TIMEOUT_MS` | No | Por defecto, 8 segundos |
| `VITE_API_URL` | No | Frontend y API están en la misma dirección, así que se usa `/api/v1` |
| `DATABASE_URL` | No (todavía) | Se usará en el proyecto 6 con PostgreSQL en Neon |

Open-Meteo no necesita clave, así que no hay ningún secreto que guardar. Si en el futuro hiciera falta uno (por ejemplo, la contraseña de la base de datos), se añadiría en Vercel en **Settings → Environment Variables**, nunca en el código ni en una variable `VITE_`, porque todo lo que empieza por `VITE_` acaba dentro del JavaScript que descarga el navegador.

## 4. Pasos para desplegar

1. Entrar en [vercel.com](https://vercel.com) con la cuenta de GitHub.
2. **Add New → Project** e importar el repositorio `alfredo93rh/pesca-fullstack`.
3. Vercel detecta **Vite** y rellena solo la configuración:
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`
4. Pulsar **Deploy**.
5. Al terminar, Vercel da la dirección de producción.

A partir de aquí, **cada `git push` a `main` despliega automáticamente** una nueva versión. Así se trabaja con integración continua: no hay que subir nada a mano.

## 5. Primer despliegue (30/12/2026)

**Direcciones:**

| | URL |
|---|---|
| Aplicación | https://pesca-fullstack.vercel.app |
| API | https://pesca-fullstack.vercel.app/api/v1 |

Vercel también crea otras direcciones para el mismo proyecto (por ejemplo `pesca-fullstack-git-main-alfredo93rh.vercel.app`, la de la rama `main`, y una distinta para cada despliegue). Esas están protegidas con el inicio de sesión de Vercel; la pública es `pesca-fullstack.vercel.app`.

**Un paso previo en GitHub:** al importar el proyecto, `pesca-fullstack` no aparecía en la lista de Vercel, solo `taskflow`. La aplicación de Vercel en GitHub solo tenía permiso para ver ese repositorio. Lo arreglé en **Adjust GitHub App Permissions → Repository access → Only select repositories**, añadiendo `pesca-fullstack`. Elegí dar acceso solo a los repositorios necesarios, no a todos, para que Vercel no vea más de lo que necesita. GitHub pidió confirmar la identidad por correo (modo *sudo*) por ser un cambio de permisos.

El despliegue tardó unos **20 segundos**, sin errores.

## 6. Comprobaciones en producción

| Prueba | Resultado |
|---|---|
| `GET /api/v1/health` | `200` `{"status":"ok"}` |
| `GET /api/v1/spots` | `200` con las 3 zonas de ejemplo (se ven en la página de inicio) |
| `GET /api/v1/spots/:id/conditions` (Playa de la Concha) | `200` con datos reales de Open-Meteo: condiciones, 24 horas de previsión, índice de pesca y marea |
| `GET /api/v1/nada` (ruta que no existe) | `404` con el formato de error de la API |
| Abrir directamente `/spots/:id` (o recargar la página) | `200`: devuelve `index.html` y React Router muestra la zona (la regla SPA de `vercel.json` funciona) |
| Región de la función | `cdg1` (París), según la cabecera `x-vercel-id` de la respuesta |
| Errores en los registros de Vercel | Ninguno |
| Desde el móvil (Android) | Correcto: navegación inferior, lista por horas deslizable, ubicación por GPS, tema oscuro y nudos guardados al volver a abrir. Detalles en [testing.md](testing.md#12-la-app-desplegada-desde-el-móvil-30122026) |

**Mejora tras la prueba:** el mensaje del 404 mostraba también los parámetros de la dirección (lo que va detrás de `?`). Lo cambié para que muestre solo la ruta, porque los parámetros pueden llevar datos que no hace falta devolver.

### Cómo ver los registros

En el panel de Vercel, dentro del proyecto: **Deployments** muestra cada despliegue con su registro de compilación (lo que sale al ejecutar `npm run build`), y **Logs** muestra las peticiones que recibe la API en tiempo real, con los `console.error` del backend si algo falla (por ejemplo, si Open-Meteo no responde).

## 7. Plan gratuito y limitaciones

- **Plan Hobby de Vercel:** gratuito para proyectos personales y no comerciales, como este.
- **Datos en memoria:** cada función de Vercel tiene su propia memoria y se reinicia cuando lleva un rato sin usarse o con cada despliegue. Las zonas que se creen pueden desaparecer y volverán las de ejemplo. Es una limitación asumida en esta fase; se resuelve en el proyecto 6 con la base de datos.
- **Arranque en frío:** si nadie ha usado la API en un rato, la primera petición tarda algo más, porque Vercel tiene que arrancar la función.
