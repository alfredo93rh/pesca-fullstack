import type { ReactNode } from 'react'

interface FormFieldProps {
  label: string
  htmlFor: string // id del campo, para enlazar la etiqueta con él
  error?: string // Mensaje de error de validación
  hint?: string // Texto de ayuda bajo el campo
  children: ReactNode // El campo en sí: <input>, <select>, <textarea>… (composición)
}

// Envoltorio de un campo de formulario: etiqueta + campo + ayuda o error
export function FormField({ label, htmlFor, error, hint, children }: FormFieldProps) {
  return (
    <div className="space-y-1">
      <label htmlFor={htmlFor} className="block font-medium text-slate-700">
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="text-sm text-slate-500">{hint}</p>
      )}
    </div>
  )
}

// Clases comunes para inputs, selects y textareas
export const inputClasses =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-base ' +
  'focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-200'
