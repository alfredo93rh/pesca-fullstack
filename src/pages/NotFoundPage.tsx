import { Link, useLocation } from 'react-router'

// Página 404: se muestra en cualquier ruta que no exista.
// useLocation() da información de la URL actual, para mostrar qué ruta se ha pedido.
export function NotFoundPage() {
  const location = useLocation()

  return (
    <section className="py-12 text-center">
      <p className="text-6xl font-bold text-sky-200">404</p>
      <h1 className="mt-4 text-2xl font-bold text-sky-800 dark:text-sky-300">Página no encontrada</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        La dirección <code className="rounded bg-slate-100 px-1">{location.pathname}</code> no
        existe.
      </p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-xl bg-sky-600 px-4 py-2 font-semibold text-white hover:bg-sky-700"
      >
        Volver a mis zonas
      </Link>
    </section>
  )
}
