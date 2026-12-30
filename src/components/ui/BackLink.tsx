import { Link } from 'react-router'

interface BackLinkProps {
  to: string
  label: string // Texto del enlace, por ejemplo "Mis zonas"
}

// Enlace para volver a la página anterior ("← Mis zonas").
// min-h-11 (44 px de alto) para que sea fácil de pulsar con el dedo aunque el texto sea pequeño.
export function BackLink({ to, label }: BackLinkProps) {
  return (
    <Link
      to={to}
      className="group -ml-1 inline-flex min-h-11 items-center gap-1 px-1 text-sm text-sky-700 dark:text-sky-300"
    >
      {/* Al pasar el ratón solo se subraya el texto, no la flecha (group-hover: el estilo
          se aplica al pasar por encima del enlace entero, pero solo en este <span>) */}
      <span aria-hidden="true">←</span>
      <span className="group-hover:underline">{label}</span>
    </Link>
  )
}
