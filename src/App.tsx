import { Route, Routes } from 'react-router'
import { Layout } from './components/layout/Layout'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { SettingsPage } from './pages/SettingsPage'
import { SpotDetailPage } from './pages/SpotDetailPage'
import { SpotFormPage } from './pages/SpotFormPage'

// Mapa de rutas de la aplicación (ver docs/routing.md).
// Todas las rutas van dentro de <Layout />, así comparten la cabecera y la navegación.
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
