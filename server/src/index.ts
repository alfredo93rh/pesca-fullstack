import { app } from './app.js'
import { env } from './config/env.js'

// Arranca el servidor en local (en desarrollo).
app.listen(env.port, () => {
  console.log(`API escuchando en http://localhost:${env.port}`)
})
