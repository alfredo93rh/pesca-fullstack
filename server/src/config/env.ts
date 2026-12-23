// Configuración del servidor leída de las variables de entorno.
// Si no existe la variable, se usa un valor por defecto para desarrollo.
export const env = {
  port: Number(process.env.PORT ?? 3000),
}
