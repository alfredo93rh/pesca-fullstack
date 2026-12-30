import { Router } from 'express'
import type { Request, Response } from 'express'
import { openApiDocument } from '../docs/openapi.js'

// Documentación interactiva de la API (Swagger UI).
// - GET /api/v1/openapi.json → la especificación OpenAPI, en JSON
// - GET /api/docs            → página de Swagger UI que lee esa especificación
//
// Swagger UI se carga desde la CDN de jsDelivr, con la versión fija (5.36.0) y con
// "integrity" (SRI): el navegador calcula el hash del archivo descargado y, si no
// coincide con el de aquí, no lo ejecuta. Así, si alguien modificara el archivo en
// la CDN, la página no cargaría código distinto del que se ha comprobado.
// Se usa la CDN en lugar del paquete swagger-ui-express para no añadir dependencias
// al proyecto y porque así funciona igual en local que en la función de Vercel.

export const openApiRouter = Router()

openApiRouter.get('/', (_req: Request, res: Response) => {
  res.status(200).json(openApiDocument)
})

const SWAGGER_UI_VERSION = '5.36.0'
const CDN = `https://cdn.jsdelivr.net/npm/swagger-ui-dist@${SWAGGER_UI_VERSION}`

const docsPage = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>API de pesca-fullstack · Documentación</title>
    <link rel="stylesheet" href="${CDN}/swagger-ui.css"
      integrity="sha384-z/AtSaOHGn5MJ5auAHXUypohywlIWLBZo1jeGmhdpVIbCnFhxAH92cwdV41oyINc" crossorigin="anonymous" />
    <style>body { margin: 0 } .swagger-ui .topbar { display: none }</style>
  </head>
  <body>
    <div id="swagger-ui"></div>
    <noscript>Esta página necesita JavaScript. La especificación está en /api/v1/openapi.json</noscript>
    <script src="${CDN}/swagger-ui-bundle.js"
      integrity="sha384-fUpRgC19yPykTqzdrUbdAg8NTiu16NEKf9U12J+IJWCg8/1mEI8f2+PEIz60Wyd+" crossorigin="anonymous"></script>
    <script>
      window.ui = SwaggerUIBundle({ url: '/api/v1/openapi.json', dom_id: '#swagger-ui' })
    </script>
  </body>
</html>`

export const docsRouter = Router()

docsRouter.get('/', (_req: Request, res: Response) => {
  res.status(200).type('html').send(docsPage)
})
