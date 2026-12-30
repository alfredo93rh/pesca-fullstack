import { Component, type ErrorInfo, type ReactNode } from 'react'
import { ErrorMessage } from '../ui/ErrorMessage'

interface PageErrorBoundaryProps {
  children: ReactNode
}

interface PageErrorBoundaryState {
  hasError: boolean
}

// "Barrera de errores" (error boundary) alrededor de la página actual.
// Con la carga diferida, cada página se descarga al entrar en ella. Si esa descarga
// falla (no hay conexión, o la app se ha actualizado en Vercel y el archivo antiguo
// ya no existe), React lanzaría un error y la pantalla se quedaría en blanco.
// Esta barrera lo recoge y muestra un mensaje con un botón para recargar.
// La cabecera y la navegación siguen funcionando, porque están fuera de la barrera.
//
// Tiene que ser un componente de clase: React todavía no permite crear
// error boundaries con funciones y hooks.
export class PageErrorBoundary extends Component<PageErrorBoundaryProps, PageErrorBoundaryState> {
  state: PageErrorBoundaryState = { hasError: false }

  // React la llama cuando un componente de dentro lanza un error al pintarse
  static getDerivedStateFromError(): PageErrorBoundaryState {
    return { hasError: true }
  }

  // Se registra en la consola para poder ver qué ha fallado
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Error al mostrar la página:', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorMessage
          message="No se ha podido cargar esta página. Comprueba la conexión o recarga: puede que la aplicación se haya actualizado."
          onRetry={() => window.location.reload()}
        />
      )
    }
    return this.props.children
  }
}
