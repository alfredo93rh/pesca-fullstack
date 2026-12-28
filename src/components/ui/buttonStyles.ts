// Estilos de botón compartidos por <Button> y por los enlaces con aspecto de botón (<Link>)

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold transition ' +
  'active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-sky-600 text-white hover:bg-sky-700',
  secondary: 'border border-sky-600 text-sky-700 hover:bg-sky-50',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  ghost: 'text-slate-600 hover:bg-slate-100',
}

export function buttonClasses(variant: ButtonVariant = 'primary', fullWidth = false): string {
  return `${BASE} ${VARIANTS[variant]} ${fullWidth ? 'w-full' : ''}`
}
