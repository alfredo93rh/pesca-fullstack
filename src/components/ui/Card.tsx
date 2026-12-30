import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode // Contenido de la tarjeta (composición)
  title?: string
  className?: string
}

// Contenedor con fondo blanco, bordes redondeados y sombra
export function Card({ children, title, className = '' }: CardProps) {
  return (
    <section className={`rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-800 ${className}`}>
      {title && <h2 className="mb-3 text-lg font-semibold text-slate-800 dark:text-slate-100">{title}</h2>}
      {children}
    </section>
  )
}
