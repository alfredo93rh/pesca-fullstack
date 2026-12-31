import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ErrorMessage } from './ErrorMessage'
import { Modal } from './Modal'

function renderModal(props: Partial<Parameters<typeof Modal>[0]> = {}) {
  const onConfirm = vi.fn()
  const onCancel = vi.fn()
  render(
    <Modal open title="¿Borrar esta zona?" confirmLabel="Borrar" danger onConfirm={onConfirm} onCancel={onCancel} {...props}>
      <p>Esta acción no se puede deshacer.</p>
    </Modal>,
  )
  return { onConfirm, onCancel }
}

describe('Modal', () => {
  it('cerrado no pinta nada', () => {
    renderModal({ open: false })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('es un diálogo accesible con su título', () => {
    renderModal()
    expect(screen.getByRole('dialog', { name: '¿Borrar esta zona?' })).toBeInTheDocument()
    expect(screen.getByText('Esta acción no se puede deshacer.')).toBeInTheDocument()
  })

  it('llama a onConfirm o a onCancel según el botón', async () => {
    const user = userEvent.setup()
    const { onConfirm, onCancel } = renderModal()
    await user.click(screen.getByRole('button', { name: 'Borrar' }))
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('se cierra con la tecla Escape y al pulsar fuera, pero no al pulsar dentro', async () => {
    const user = userEvent.setup()
    const { onCancel } = renderModal()
    await user.keyboard('{Escape}')
    expect(onCancel).toHaveBeenCalledTimes(1)

    await user.click(screen.getByText('Esta acción no se puede deshacer.'))
    expect(onCancel).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('dialog').parentElement!)
    expect(onCancel).toHaveBeenCalledTimes(2)
  })

  it('mientras se procesa, desactiva los botones y no se puede cerrar', async () => {
    const user = userEvent.setup()
    const { onCancel } = renderModal({ loading: true })
    expect(screen.getByRole('button', { name: 'Un momento…' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
    await user.keyboard('{Escape}')
    expect(onCancel).not.toHaveBeenCalled()
  })
})

describe('ErrorMessage', () => {
  it('muestra el mensaje como alerta y el botón Reintentar solo si hay onRetry', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const { rerender } = render(<ErrorMessage message="Sin conexión" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Sin conexión')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()

    rerender(<ErrorMessage message="Sin conexión" onRetry={onRetry} />)
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})
