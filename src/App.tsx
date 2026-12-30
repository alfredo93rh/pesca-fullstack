import { lazy } from 'react'
import { Route, Routes } from 'react-router'
import { Layout } from './components/layout/Layout'
import { HomePage } from './pages/HomePage'

// Carga diferida (lazy loading) de las páginas (ver docs/routing.md, apartado 7).
// Cada página se descarga solo la primera vez que se entra en ella, en lugar de ir
// todas dentro del JavaScript inicial. Mis zonas (la página de inicio) se carga
// normal, porque es la que se abre casi siempre al entrar.
// React.lazy necesita un "export default"; las páginas usan exportaciones con nombre,
// así que con .then() se convierte la exportación con nombre en la "default".
const SpotDetailPage = lazy(() =>
  import('./pages/SpotDetailPage').then((module) => ({ default: module.SpotDetailPage })),
)
const SpotFormPage = lazy(() =>
  import('./pages/SpotFormPage').then((module) => ({ default: module.SpotFormPage })),
)
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((module) => ({ default: module.SettingsPage })),
)
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })),
)

// Mapa de rutas de la aplicación (ver docs/routing.md).
// Todas las rutas van dentro de <Layout />, así comparten la cabecera y la navegación.
// El <Suspense> que muestra "Cargando página…" mientras llega una página está en el Layout.
function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="spots/new" element={<SpotFormPage />} />
        <Route path="spots/:id" element={<SpotDetailPage />} />
        <Route path="spots/:id/edit" element={<SpotFormPage />} />
        <Route path="settings" element={<SettingsPage />} />
        {/* Cualquier otra ruta: página 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
