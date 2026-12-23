// Tipos de las variables de entorno del frontend.
// En Vite, solo las variables que empiezan por VITE_ llegan al navegador.
interface ImportMetaEnv {
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
