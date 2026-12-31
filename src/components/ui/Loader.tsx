interface LoaderProps {
  message?: string
}

// Indicador de carga (estado "loading" de las peticiones a la API).
// Aparece poco a poco y con un pequeño retraso (150 ms): si los datos llegan enseguida,
// no da tiempo a verlo y no hay un parpadeo de "Cargando…"
export function Loader({ message = 'Cargando…' }: LoaderProps) {
  return (
    <div
      className="flex items-center justify-center gap-3 py-8 text-slate-500 dark:text-slate-400 motion-safe:animate-fade-in motion-safe:[animation-delay:150ms]"
      role="status"
    >
      <span className="h-5 w-5 motion-safe:animate-spin rounded-full border-2 border-sky-200 border-t-sky-600" />
      <span>{message}</span>
    </div>
  )
}
