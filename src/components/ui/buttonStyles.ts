// Estilos de botón compartidos por <Button> y por los enlaces con aspecto de botón (<Link>)

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'

// cursor-pointer: Tailwind 4 deja los <button> con el cursor normal (flecha) por defecto;
// con esta clase sale la "manita" igual que en los enlaces. Desactivados, cursor de prohibido.
// Al pulsar, el botón se encoge un poco (active:scale-95), salvo si el usuario ha pedido
// reducir el movimiento (motion-safe:).
const BASE =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold transition ' +
  'motion-safe:active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-sky-600 text-white hover:bg-sky-700',
  // El fondo de las páginas es sky-50: el hover del tema claro tiene que ser más oscuro (sky-100)
  // para que se note, también cuando el botón está fuera de una tarjeta
  secondary: 'border border-sky-600 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-slate-700',
  // Borrar: al pasar el ratón se oscurece bastante (red-800) para que se note que se va a pulsar
  danger: 'bg-red-600 text-white hover:bg-red-800',
  ghost: 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700',
}

export function buttonClasses(variant: ButtonVariant = 'primary', fullWidth = false): string {
  return `${BASE} ${VARIANTS[variant]} ${fullWidth ? 'w-full' : ''}`
}
