import { Card } from '../components/ui/Card'
import { usePreferences } from '../hooks/usePreferences'
import type { Theme, WindUnit } from '../context/PreferencesContext'

// Grupo de opciones con aspecto de botones (solo se puede elegir una)
interface OptionGroupProps<T extends string> {
  label: string
  name: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}

function OptionGroup<T extends string>({ label, name, options, value, onChange }: OptionGroupProps<T>) {
  return (
    <fieldset>
      <legend className="mb-2 font-medium text-slate-700 dark:text-slate-200">{label}</legend>
      <div className="grid grid-cols-2 gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={`cursor-pointer rounded-xl border px-4 py-3 text-center font-medium transition ${
              value === option.value
                ? 'border-sky-600 bg-sky-600 text-white'
                : 'border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-slate-700'
            }`}
          >
            {/* El radio se oculta visualmente pero sigue funcionando con el teclado */}
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

const WIND_OPTIONS: { value: WindUnit; label: string }[] = [
  { value: 'kmh', label: 'km/h' },
  { value: 'kn', label: 'Nudos' },
]

const THEME_OPTIONS: { value: Theme; label: string }[] = [
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
]

// Página de ajustes: /settings
// Lee y cambia las preferencias del Context. Los cambios se aplican al momento en
// toda la app y se guardan en el navegador (localStorage).
export function SettingsPage() {
  const { windUnit, theme, setWindUnit, setTheme } = usePreferences()

  return (
    <section className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold text-sky-800 dark:text-sky-300">Ajustes</h1>

      <Card>
        <div className="space-y-6">
          <OptionGroup
            label="Unidad del viento"
            name="wind-unit"
            options={WIND_OPTIONS}
            value={windUnit}
            onChange={setWindUnit}
          />
          <OptionGroup label="Tema" name="theme" options={THEME_OPTIONS} value={theme} onChange={setTheme} />
        </div>
      </Card>

      <p className="text-sm text-slate-500 dark:text-slate-400">
        Las preferencias se guardan solo en este navegador. En otro dispositivo tendrás que elegirlas
        de nuevo.
      </p>
    </section>
  )
}
