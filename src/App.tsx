import { useEffect, useState } from 'react'

type ApiStatus = 'comprobando' | 'conectada' | 'no disponible'

// Pantalla de prueba temporal: sirve para comprobar que React, Tailwind y la API funcionan.
// Se sustituirá por las páginas reales cuando configuremos React Router.
function App() {
  const [count, setCount] = useState(0)
  const [apiStatus, setApiStatus] = useState<ApiStatus>('comprobando')

  // Al cargar la página, pregunta a la API si está funcionando
  useEffect(() => {
    fetch('/api/v1/health')
      .then((res) => setApiStatus(res.ok ? 'conectada' : 'no disponible'))
      .catch(() => setApiStatus('no disponible'))
  }, [])

  const statusColor =
    apiStatus === 'conectada'
      ? 'text-green-700'
      : apiStatus === 'no disponible'
        ? 'text-red-700'
        : 'text-slate-500'

  return (
    <main className="min-h-screen bg-sky-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6 text-center">
        <h1 className="text-2xl font-bold text-sky-800">pesca-fullstack</h1>
        <p className="mt-2 text-slate-600">
          Si ves esta tarjeta con colores y bordes redondeados, Tailwind CSS funciona.
        </p>

        <p className="mt-4 text-sm">
          API: <span className={`font-semibold ${statusColor}`}>{apiStatus}</span>
        </p>

        <button
          type="button"
          onClick={() => setCount((c) => c + 1)}
          className="mt-6 w-full rounded-xl bg-sky-600 px-4 py-3 font-semibold text-white hover:bg-sky-700 active:scale-95 transition"
        >
          Has pulsado {count} {count === 1 ? 'vez' : 'veces'}
        </button>
      </div>
    </main>
  )
}

export default App
