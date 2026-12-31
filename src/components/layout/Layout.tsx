import { Suspense } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { usePreferences } from '../../hooks/usePreferences'
import { Loader } from '../ui/Loader'
import { PageErrorBoundary } from './PageErrorBoundary'

// Enlaces de navegación principales (se usan en la barra inferior y en la superior)
const NAV_LINKS = [
  { to: '/', label: 'Mis zonas', end: true },
  { to: '/spots/new', label: 'Nueva zona', end: false },
  { to: '/settings', label: 'Ajustes', end: false },
]

// Clases de un enlace según si es la página activa o no
function navLinkClass({ isActive }: { isActive: boolean }) {
  return isActive
    ? 'text-sky-700 font-semibold dark:text-sky-300'
    : 'text-slate-500 hover:text-sky-700 dark:text-slate-400 dark:hover:text-sky-300'
}

// Estructura común de todas las páginas: cabecera, contenido y navegación.
// <Outlet /> es el hueco donde React Router pinta la página de la ruta actual.
export function Layout() {
  // Botón rápido para cambiar el tema (también se puede cambiar en Ajustes)
  const { theme, setTheme } = usePreferences()

  // La dirección actual: al cambiar de página se "reinicia" la barrera de errores (key),
  // así un fallo al cargar una página no se queda en pantalla al ir a otra
  const { pathname } = useLocation()

  return (
    <div className="min-h-screen bg-sky-50 text-slate-800 dark:bg-slate-900 dark:text-slate-100">
      {/* Cabecera */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-700 dark:bg-slate-800/90">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-1 lg:max-w-6xl">
          <Link to="/" className="inline-flex min-h-11 items-center text-lg font-bold text-sky-800 dark:text-sky-300">
            pesca-fullstack
          </Link>

          <div className="flex items-center gap-6">
            {/* Navegación superior: solo en pantallas medianas o grandes (md:) */}
            <nav className="hidden gap-6 md:flex" aria-label="Navegación principal">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) => `inline-flex min-h-11 items-center ${navLinkClass({ isActive })}`}
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="min-h-11 cursor-pointer rounded-lg border border-slate-300 px-3 text-sm text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              {theme === 'dark' ? 'Tema claro' : 'Tema oscuro'}
            </button>
          </div>
        </div>
      </header>

      {/* Contenido de la página actual. El padding inferior deja hueco a la barra del móvil */}
      <main className="mx-auto max-w-3xl px-4 py-6 pb-24 md:pb-6 lg:max-w-6xl">
        {/* Suspense: mientras se descarga una página con carga diferida (ver App.tsx),
            muestra "Cargando página…" en su lugar. La cabecera y la navegación no desaparecen */}
        <PageErrorBoundary key={pathname}>
          {/* Al cambiar de página, la nueva aparece poco a poco. Como la barrera de errores
              tiene key={pathname}, este div se crea de nuevo en cada página y la animación
              se repite */}
          <div className="motion-safe:animate-fade-in">
            <Suspense fallback={<Loader message="Cargando página…" />}>
              <Outlet />
            </Suspense>
          </div>
        </PageErrorBoundary>
      </main>

      {/* Navegación inferior: solo en móvil (se oculta a partir de md:) */}
      <nav
        className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white md:hidden dark:border-slate-700 dark:bg-slate-800"
        aria-label="Navegación principal"
      >
        <ul className="grid grid-cols-3">
          {NAV_LINKS.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `block py-4 text-center text-sm ${navLinkClass({ isActive })}`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
