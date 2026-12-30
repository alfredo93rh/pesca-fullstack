import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'
import { PreferencesProvider } from './context/PreferencesProvider'

// BrowserRouter envuelve toda la app para que React Router pueda leer la URL
// del navegador y mostrar la página que corresponda en cada momento.
// PreferencesProvider comparte las preferencias (unidades y tema) con todos los componentes.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PreferencesProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </PreferencesProvider>
  </StrictMode>,
)
