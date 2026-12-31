import { useCallback, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useGeolocation } from '../../hooks/useGeolocation'
import type { CreateSpotInput } from '../../types'
import { formatNumber } from '../../utils/format'
import { SPOT_TYPE_LABELS } from '../../utils/labels'
import { formatLocation, googleMapsUrl, parseLocation } from '../../utils/location'
import type { ParsedLocation } from '../../utils/location'
import { NAME_MAX, NOTES_MAX, validateSpotForm } from '../../utils/spotValidation'
import type { SpotFormValues } from '../../utils/spotValidation'
import { Button } from '../ui/Button'
import { ErrorMessage } from '../ui/ErrorMessage'
import { FormField, inputClasses } from '../ui/FormField'
import { LocationPickerMap } from '../map'
import { MapSuspense } from '../map/MapSuspense'

const EMPTY_VALUES: SpotFormValues = { name: '', type: '', location: '', notes: '' }

interface SpotFormProps {
  initialValues?: SpotFormValues // Al editar, los datos actuales de la zona
  submitLabel: string
  submitting: boolean // Mientras se envía a la API
  serverError: string | null // Error que devuelve la API al guardar
  onSubmit: (data: CreateSpotInput) => void
  onCancel: () => void
}

// Formulario controlado para crear o editar una zona.
// "Controlado" significa que el valor de cada campo sale del estado de React
// (value={...}) y cada cambio lo actualiza (onChange). React siempre sabe qué hay escrito.
export function SpotForm({
  initialValues = EMPTY_VALUES,
  submitLabel,
  submitting,
  serverError,
  onSubmit,
  onCancel,
}: SpotFormProps) {
  const [values, setValues] = useState<SpotFormValues>(initialValues)
  // Los errores no se enseñan hasta el primer intento de guardar, para no
  // llenar de rojo un formulario que el usuario aún no ha empezado a rellenar
  const [submitted, setSubmitted] = useState(false)
  const geolocation = useGeolocation()
  // El mapa empieza cerrado: así no se descargan Leaflet ni los mapas si no hacen falta
  const [mapOpen, setMapOpen] = useState(false)

  // Validación de todo el formulario. Se recalcula solo cuando cambian los valores.
  const validation = useMemo(() => validateSpotForm(values), [values])
  const errors = submitted ? validation.errors : {}

  // Vista previa de la ubicación: si se entiende, se muestra con el enlace al mapa
  const parsedLocation = useMemo(() => parseLocation(values.location), [values.location])

  // Actualiza un campo concreto sin tocar los demás
  function updateField<K extends keyof SpotFormValues>(field: K, value: SpotFormValues[K]) {
    setValues((prev) => ({ ...prev, [field]: value }))
  }

  // Punto elegido en el mapa: se escribe en el campo de ubicación, como el GPS.
  // useCallback: el mapa usa esta función dentro de un useMemo (eventos de la chincheta)
  const handleMapChange = useCallback((location: ParsedLocation) => {
    setValues((prev) => ({ ...prev, location: formatLocation(location) }))
  }, [])

  // El punto que se enseña en el mapa: el del campo, si se entiende
  const mapValue = parsedLocation.ok ? parsedLocation.location : null

  async function handleUseMyLocation() {
    const coords = await geolocation.requestPosition()
    if (coords) updateField('location', formatLocation(coords))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault() // Evita que el navegador recargue la página al enviar
    setSubmitted(true)
    if (validation.data) onSubmit(validation.data)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {serverError && <ErrorMessage message={serverError} />}

      {submitted && !validation.data && (
        <p className="text-sm font-medium text-red-700 dark:text-red-400" role="alert">
          Revisa los campos marcados en rojo.
        </p>
      )}

      {/* Nombre */}
      <FormField label="Nombre" htmlFor="spot-name" error={errors.name} hint={`${values.name.length}/${NAME_MAX}`}>
        <input
          id="spot-name"
          type="text"
          value={values.name}
          onChange={(event) => updateField('name', event.target.value)}
          maxLength={NAME_MAX}
          placeholder="Por ejemplo: Espigón del puerto"
          aria-invalid={Boolean(errors.name)}
          className={inputClasses}
        />
      </FormField>

      {/* Tipo de sitio */}
      <FormField label="Tipo de sitio" htmlFor="spot-type" error={errors.type}>
        <select
          id="spot-type"
          value={values.type}
          onChange={(event) => updateField('type', event.target.value as SpotFormValues['type'])}
          aria-invalid={Boolean(errors.type)}
          className={inputClasses}
        >
          <option value="">Elige uno…</option>
          {Object.entries(SPOT_TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </FormField>

      {/* Ubicación */}
      <fieldset className="space-y-3">
        <legend className="font-medium text-slate-700 dark:text-slate-200">Ubicación</legend>

        <Button
          variant="secondary"
          fullWidth
          onClick={handleUseMyLocation}
          disabled={geolocation.loading}
        >
          {geolocation.loading ? 'Buscando tu ubicación…' : 'Usar mi ubicación actual'}
        </Button>
        {geolocation.error && (
          <p className="text-sm text-red-700 dark:text-red-400" role="alert">
            {geolocation.error}
          </p>
        )}
        {geolocation.position && (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Precisión aproximada: {formatNumber(geolocation.position.accuracy, 0)} m. Si estás en
            casa, mejor pega la ubicación del sitio de pesca.
          </p>
        )}

        <FormField
          label="O pega la ubicación de Google Maps"
          htmlFor="spot-location"
          error={errors.location}
        >
          <input
            id="spot-location"
            type="text"
            inputMode="text"
            value={values.location}
            onChange={(event) => updateField('location', event.target.value)}
            placeholder="43.31812, -1.98712"
            aria-invalid={Boolean(errors.location)}
            className={inputClasses}
          />
        </FormField>

        {/* Mapa: tercera forma de indicar la ubicación (se carga al abrirlo) */}
        <Button
          variant="secondary"
          fullWidth
          onClick={() => setMapOpen((open) => !open)}
          aria-expanded={mapOpen}
          aria-controls="spot-map"
        >
          {mapOpen ? 'Ocultar el mapa' : 'Elegir en el mapa'}
        </Button>
        {mapOpen && (
          <div id="spot-map" className="space-y-2">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Toca el mapa para marcar el sitio. Después puedes arrastrar la chincheta para afinar.
            </p>
            <MapSuspense>
              <LocationPickerMap value={mapValue} onChange={handleMapChange} />
            </MapSuspense>
          </div>
        )}

        {/* Ayuda desplegable: <details> se abre y se cierra sin JavaScript */}
        <details className="rounded-xl bg-sky-50 p-3 text-sm text-slate-600 dark:bg-slate-700 dark:text-slate-300">
          <summary className="flex min-h-11 cursor-pointer items-center font-medium text-sky-700 dark:text-sky-300">
            ¿Cómo copio la ubicación de Google Maps?
          </summary>
          <div className="mt-2 space-y-2">
            <p>
              <strong>En el móvil:</strong> mantén pulsado el sitio en el mapa hasta que aparezca
              una chincheta roja. Arriba, en el buscador, verás dos números (por ejemplo{' '}
              <em>43.31812, -1.98712</em>): tócalos para copiarlos y pégalos aquí.
            </p>
            <p>
              <strong>En el ordenador:</strong> haz clic derecho sobre el sitio. El primer elemento
              del menú son los dos números: al pulsarlo se copian.
            </p>
            <p>
              También vale un enlace largo de Google Maps. Los enlaces cortos (maps.app.goo.gl) no
              sirven porque no llevan las coordenadas.
            </p>
          </div>
        </details>

        {/* Vista previa de la ubicación entendida */}
        {parsedLocation.ok && (
          <p className="text-sm text-slate-700 dark:text-slate-200">
            Ubicación: {formatNumber(parsedLocation.location.latitude, 5)},{' '}
            {formatNumber(parsedLocation.location.longitude, 5)} ·{' '}
            <a
              href={googleMapsUrl(parsedLocation.location)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center font-medium text-sky-700 underline dark:text-sky-300"
            >
              Comprobar en el mapa
            </a>
          </p>
        )}
      </fieldset>

      {/* Notas */}
      <FormField
        label="Notas (opcional)"
        htmlFor="spot-notes"
        error={errors.notes}
        hint={`${values.notes.length}/${NOTES_MAX}`}
      >
        <textarea
          id="spot-notes"
          rows={3}
          value={values.notes}
          onChange={(event) => updateField('notes', event.target.value)}
          maxLength={NOTES_MAX}
          placeholder="Cebos que funcionan, mejor marea, acceso…"
          aria-invalid={Boolean(errors.notes)}
          className={inputClasses}
        />
      </FormField>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onCancel} disabled={submitting}>
          Cancelar
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Guardando…' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
