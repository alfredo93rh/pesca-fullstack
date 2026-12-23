import { Link, NavLink, Outlet } from 'react-router'

// Enlaces de navegación principales (se usan en la barra inferior y en la superior)
const NAV_LINKS = [
  { to: '/', label: 'Mis zonas', end: true },
  { to: '/spots/new', label: 'Nueva zona', end: false },
  { to: '/settings', label: 'Ajustes', end: false },
]

// Clases de un enlace según si es la página activa o no
function navLinkClass({ isActive }: { isActive: boolean }) {
  return isActive ? 'text-sky-700 font-semibold' : 'text-slate-500 hover:text-sky-700'
}

// Estructura común de todas las páginas: cabecera, contenido y navegación.
// <Outlet /> es el hueco donde React Router pinta la página de la ruta actual.
export function Layout() {
  return (
    <div className="min-h-screen bg-sky-50 text-slate-800">
      {/* Cabecera */}
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <Link to="/" className="text-lg font-bold text-sky-800">
            pesca-fullstack
          </Link>

          {/* Navegación superior: solo en pantallas medianas o grandes (md:) */}
          <nav className="hidden gap-6 md:flex" aria-label="Navegación principal">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={navLinkClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {/* Contenido de la página actual. El padding inferior deja hueco a la barra del móvil */}
      <main className="mx-auto max-w-3xl px-4 py-6 pb-24 md:pb-6">
        <Outlet />
      </main>

      {/* Navegación inferior: solo en móvil (se oculta a partir de md:) */}
      <nav
        className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white md:hidden"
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
