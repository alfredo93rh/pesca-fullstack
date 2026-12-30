interface LoaderProps {
  message?: string
}

// Indicador de carga (estado "loading" de las peticiones a la API)
export function Loader({ message = 'Cargando…' }: LoaderProps) {
  return (
    <div className="flex items-center justify-center gap-3 py-8 text-slate-500 dark:text-slate-400" role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-sky-200 border-t-sky-600" />
      <span>{message}</span>
    </div>
  )
}
