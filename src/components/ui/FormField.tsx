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
      <label htmlFor={htmlFor} className="block font-medium text-slate-700 dark:text-slate-200">
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-sm text-red-700 dark:text-red-400" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="text-sm text-slate-500 dark:text-slate-400">{hint}</p>
      )}
    </div>
  )
}

// Clases comunes para inputs, selects y textareas
export const inputClasses =
  'w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-3 text-base text-slate-800 dark:text-slate-100 ' +
  'focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:focus:ring-sky-800 dark:placeholder:text-slate-500'
