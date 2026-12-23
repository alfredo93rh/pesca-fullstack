// Página de ajustes: /settings
// Provisional: las preferencias (unidades y tema) se harán en la tarjeta "Context de preferencias".
export function SettingsPage() {
  return (
    <section>
      <h1 className="text-2xl font-bold text-sky-800">Ajustes</h1>
      <div className="mt-6 rounded-xl bg-white p-4 text-slate-500 shadow-sm">
        Aquí irán las preferencias: unidades (km/h o nudos) y tema claro u oscuro.
      </div>
    </section>
  )
}
