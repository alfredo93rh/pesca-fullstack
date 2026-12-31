import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { makeSpot, renderWithProviders } from '../../test/render'
import { SpotList } from '../spots/SpotList'
import { ErrorMessage } from './ErrorMessage'
import { Loader } from './Loader'
import { Modal } from './Modal'

// jsdom no pinta ni anima nada, así que aquí se comprueba que cada elemento lleva su clase
// de animación con "motion-safe:" (solo se anima si no se ha pedido reducir el movimiento).
// Que la animación se ve, y que no se ve con "reducir movimiento", se comprobó en Chrome
// (docs/testing.md, apartado 15).

describe('Animaciones', () => {
  it('las tarjetas de la lista aparecen una detrás de otra, con un retraso máximo de 300 ms', () => {
    const spots = Array.from({ length: 10 }, (_, i) => makeSpot({ id: `spot-${i}`, name: `Zona ${i}` }))
    renderWithProviders(<SpotList spots={spots} />)
    const items = screen.getAllByRole('listitem')
    expect(items[0]).toHaveClass('motion-safe:animate-fade-up')
    expect(items.map((item) => item.style.animationDelay)).toEqual([
      '0ms', '50ms', '100ms', '150ms', '200ms', '250ms', '300ms', '300ms', '300ms', '300ms',
    ])
  })

  it('el modal sube desde abajo en el móvil y crece en el ordenador, y el fondo aparece poco a poco', () => {
    render(<Modal open title="¿Borrar?" onConfirm={vi.fn()} onCancel={vi.fn()}>Texto</Modal>)
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveClass('motion-safe:animate-slide-up', 'sm:motion-safe:animate-pop-in')
    expect(dialog.parentElement).toHaveClass('motion-safe:animate-fade-in')
  })

  it('los mensajes de error y de carga aparecen poco a poco (la carga, con 150 ms de retraso)', () => {
    render(<ErrorMessage message="Sin conexión" />)
    expect(screen.getByRole('alert')).toHaveClass('motion-safe:animate-fade-in')

    render(<Loader />)
    expect(screen.getByRole('status')).toHaveClass('motion-safe:animate-fade-in', 'motion-safe:[animation-delay:150ms]')
  })

  it('todas las animaciones usan motion-safe: ninguna clase animate- va sin él', () => {
    const spots = [makeSpot()]
    const { container } = renderWithProviders(
      <>
        <SpotList spots={spots} />
        <Modal open title="¿Borrar?" onConfirm={vi.fn()} onCancel={vi.fn()}>Texto</Modal>
        <ErrorMessage message="Error" />
        <Loader />
      </>,
    )
    const classes = [...container.ownerDocument.querySelectorAll('[class]')].flatMap((el) => [...el.classList])
    const unsafe = classes.filter((name) => name.includes('animate-') && !name.includes('motion-safe:'))
    expect(unsafe).toEqual([])
  })
})
