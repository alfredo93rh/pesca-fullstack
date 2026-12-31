import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { Button } from './Button'

interface ModalProps {
  open: boolean
  title: string
  children: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean // Botón de confirmar en rojo (acciones como borrar)
  loading?: boolean // Desactiva los botones mientras se procesa la acción
  onConfirm: () => void
  onCancel: () => void
}

// Ventana de confirmación que se muestra encima de la página
export function Modal({
  open,
  title,
  children,
  confirmLabel = 'Aceptar',
  cancelLabel = 'Cancelar',
  danger = false,
  loading = false,
  onConfirm,
  onCancel,
}: ModalProps) {
  // Mientras está abierto, la tecla Escape cierra el modal.
  // useEffect añade el "listener" al abrir y lo quita al cerrar (función de limpieza).
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !loading) onCancel()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, loading, onCancel])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-20 flex items-end justify-center bg-slate-900/50 p-4 sm:items-center motion-safe:animate-fade-in"
      onClick={loading ? undefined : onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        // Animación: en el móvil el modal sale pegado abajo y sube; en el ordenador, en el centro, crece
        className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-800 p-6 shadow-xl motion-safe:animate-slide-up sm:motion-safe:animate-pop-in"
        onClick={(event) => event.stopPropagation()} // Que un clic dentro no cierre el modal
      >
        <h2 id="modal-title" className="text-lg font-bold text-slate-800 dark:text-slate-100">
          {title}
        </h2>
        <div className="mt-2 text-slate-600 dark:text-slate-300">{children}</div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} disabled={loading}>
            {loading ? 'Un momento…' : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
