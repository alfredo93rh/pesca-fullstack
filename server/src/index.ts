import { app } from './app'
import { env } from './config/env'

// Arranca el servidor en local (en desarrollo).
app.listen(env.port, () => {
  console.log(`API escuchando en http://localhost:${env.port}`)
})
