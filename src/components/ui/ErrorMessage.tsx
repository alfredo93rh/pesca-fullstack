import { Button } from './Button'

interface ErrorMessageProps {
  message: string
  onRetry?: () => void // Si se pasa, se muestra el botón "Reintentar"
}

// Mensaje de error (estado "error" de las peticiones a la API)
export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800" role="alert">
      <p>{message}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-3 border-red-600 text-red-700 hover:bg-red-100" onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </div>
  )
}
