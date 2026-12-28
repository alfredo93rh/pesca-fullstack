import { Link, useParams } from 'react-router'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { useGeolocation } from '../hooks/useGeolocation'
import { formatNumber } from '../utils/format'

// Formulario de zona. La misma página sirve para dos rutas:
// - /spots/new       → crear una zona (no hay :id en la URL)
// - /spots/:id/edit  → editar una zona existente (sí hay :id)
// Provisional: el formulario completo se hará en la tarjeta "Formulario de zona con ubicación".
// De momento ya se puede probar el custom hook useGeolocation().
export function SpotFormPage() {
  const { id } = useParams()
  const isEditing = id !== undefined
  const { position, loading, error, requestPosition } = useGeolocation()

  return (
    <section className="space-y-4">
      <div>
        <Link to={isEditing ? `/spots/${id}` : '/'} className="text-sm text-sky-700">
          ← Volver
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-sky-800">
          {isEditing ? 'Editar zona' : 'Nueva zona'}
        </h1>
      </div>

      <Card title="Ubicación">
        <Button onClick={requestPosition} disabled={loading} fullWidth>
          {loading ? 'Buscando tu ubicación…' : 'Usar mi ubicación actual'}
        </Button>
        {error && (
          <p className="mt-3 text-sm text-red-700" role="alert">
            {error}
          </p>
        )}
        {position && (
          <p className="mt-3 text-slate-700">
            {formatNumber(position.latitude, 5)}, {formatNumber(position.longitude, 5)}
            <span className="block text-sm text-slate-500">
              Precisión aproximada: {formatNumber(position.accuracy, 0)} m
            </span>
          </p>
        )}
      </Card>

      <p className="text-slate-500">
        Aquí irá el resto del formulario {isEditing ? 'para editar la zona' : 'para crear una zona'}.
      </p>
    </section>
  )
}
