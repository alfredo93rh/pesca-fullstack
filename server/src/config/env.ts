// Configuración del servidor leída de las variables de entorno.
// Si no existe la variable, se usa un valor por defecto para desarrollo.
export const env = {
  port: Number(process.env.PORT ?? 3000),
  openMeteo: {
    forecastUrl: process.env.OPEN_METEO_FORECAST_URL ?? 'https://api.open-meteo.com/v1/forecast',
    marineUrl: process.env.OPEN_METEO_MARINE_URL ?? 'https://marine-api.open-meteo.com/v1/marine',
    timeoutMs: Number(process.env.OPEN_METEO_TIMEOUT_MS ?? 8000),
  },
}
