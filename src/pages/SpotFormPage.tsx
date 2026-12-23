import { Link, useParams } from 'react-router'

// Formulario de zona. La misma página sirve para dos rutas:
// - /spots/new       → crear una zona (no hay :id en la URL)
// - /spots/:id/edit  → editar una zona existente (sí hay :id)
// Provisional: el formulario completo se hará en la tarjeta "Formulario de zona con ubicación".
export function SpotFormPage() {
  const { id } = useParams()
  const isEditing = id !== undefined

  return (
    <section>
      <Link to={isEditing ? `/spots/${id}` : '/'} className="text-sm text-sky-700">
        ← Volver
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-sky-800">
        {isEditing ? 'Editar zona' : 'Nueva zona'}
      </h1>
      <div className="mt-6 rounded-xl bg-white p-4 text-slate-500 shadow-sm">
        Aquí irá el formulario {isEditing ? 'para editar la zona' : 'para crear una zona'}.
      </div>
    </section>
  )
}
