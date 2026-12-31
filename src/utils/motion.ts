// ¿Ha pedido el usuario que se reduzca el movimiento? Es una opción de accesibilidad
// del sistema (Windows, Android, iOS, macOS) para personas a las que las animaciones
// marean o distraen. Las clases de Tailwind lo respetan con "motion-safe:"; esta función
// sirve para lo que se hace desde JavaScript, como el desplazamiento suave de la página.
export function prefersReducedMotion(): boolean {
  // matchMedia no existe en algunos entornos (por ejemplo, en los tests con jsdom)
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// Desplazamiento suave, salvo si se ha pedido reducir el movimiento
export function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? 'auto' : 'smooth'
}
