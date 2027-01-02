# pesca-fullstack

> Nombre provisional. El nombre definitivo de la aplicación está por decidir.

Aplicación web para pescadores de costa: guarda tus zonas de pesca y consulta en cada una el oleaje, el viento, la presión, la temperatura y la marea, tanto en el momento actual como en la previsión por horas, con un índice de pesca orientativo y las mejores horas del día para ir. Las zonas se pueden ver en una lista con filtros o en un mapa. Diseñada sobre todo para usarse desde el móvil.

Proyecto de la **Fase 5: integración y despliegue de una aplicación fullstack** con React, TypeScript, Tailwind CSS, Node.js y Express.

## Enlaces

- **Tablero de Trello:** [pesca-fullstack · Fase 5](https://trello.com/b/vJTkzRSy/pesca-fullstack-fase-5)
- **Aplicación desplegada:** https://pesca-fullstack.vercel.app
- **API desplegada:** https://pesca-fullstack.vercel.app/api/v1 (por ejemplo, [estado de la API](https://pesca-fullstack.vercel.app/api/v1/health) o [lista de zonas](https://pesca-fullstack.vercel.app/api/v1/spots))
- **Documentación interactiva de la API (Swagger):** https://pesca-fullstack.vercel.app/api/docs

## Tecnologías

| Parte | Tecnologías |
|---|---|
| Frontend | React, TypeScript, Tailwind CSS, React Router, Vite, Leaflet (mapas de OpenStreetMap) |
| Backend | Node.js, Express, TypeScript |
| Datos meteorológicos | [Open-Meteo](https://open-meteo.com/) (API pública y gratuita) |
| Tests | Vitest, React Testing Library, supertest |
| Organización | Kanban en Trello |
| Despliegue | Vercel |

## Cómo ejecutarlo en local

**Requisitos:** Node.js 22 o superior y Git.

```bash
# 1. Clonar el repositorio
git clone https://github.com/alfredo93rh/pesca-fullstack.git
cd pesca-fullstack

# 2. Instalar las dependencias
npm install

# 3. (Opcional) Crear el archivo de variables de entorno a partir de la plantilla
cp .env.example .env

# 4. Arrancar frontend y backend a la vez
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:3000 (desde el frontend se accede a través de `/api`)
- Documentación de la API (Swagger): http://localhost:3000/api/docs

### Scripts disponibles

| Comando | Qué hace |
|---|---|
| `npm run dev` | Arranca frontend y backend a la vez |
| `npm run dev:web` | Arranca solo el frontend (Vite) |
| `npm run dev:api` | Arranca solo el backend (Express) |
| `npm run build` | Comprueba los tipos y genera la versión de producción |
| `npm run lint` | Revisa el código con ESLint |
| `npm test` | Ejecuta los tests automáticos (Vitest y React Testing Library) |
| `npm run test:watch` | Ejecuta los tests cada vez que se guarda un archivo |
| `npm run preview` | Sirve la versión de producción en local |

## Estructura del proyecto

```
pesca-fullstack/
├── api/           Punto de entrada de la API en Vercel (reutiliza server/src/app.ts)
├── docs/          Documentación del proyecto
├── server/src/    Backend (Express): routes, controllers, services, repositories, config
├── sql/           Base de datos: esquema, datos de ejemplo y consultas
├── src/           Frontend (React): components, pages, hooks, context, api, types, utils
└── vercel.json    Configuración de Vercel (rutas de la API y de la SPA)
```

## Documentación

- [Metodologías ágiles](docs/agile.md)
- [Idea del proyecto](docs/idea.md)
- [Organización del proyecto](docs/project-management.md)
- [Arquitectura de la aplicación](docs/design.md)
- [Arquitectura de datos](docs/arquitectura-datos.md)
- [Análisis de las consultas SQL](docs/analisis-sql.md)
- [Documentación de la API](docs/api.md)
- [Capa de red del frontend y contrato de tipos](docs/api-client.md)
- [Rutas y navegación](docs/routing.md)
- [Componentes](docs/components.md)
- [Hooks y custom hooks](docs/hooks.md)
- [Context y estado global](docs/context.md)
- [Formularios](docs/forms.md)
- [Pruebas](docs/testing.md)
- [Despliegue](docs/deployment.md)
- [Retrospectiva](docs/retrospective.md)

## Autor

Alfredo Ramírez Herrero · [GitHub](https://github.com/alfredo93rh)
