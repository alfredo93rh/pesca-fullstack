import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { makeConditions, makeHour } from '../../test/conditions'
import { renderWithProviders } from '../../test/render'
import { BestHoursCard } from './BestHoursCard'
import { HourlyForecast } from './HourlyForecast'

const conditions = makeConditions()
const now = conditions.current.time // 2026-07-15T12:00

describe('BestHoursCard', () => {
  it('muestra cada franja con su valoración y sus motivos', () => {
    renderWithProviders(<BestHoursCard bestHours={conditions.bestHours} daylight={conditions.daylight} now={now} />)
    const windows = screen.getAllByRole('listitem').filter((item) => item.querySelector('p'))
    expect(windows).toHaveLength(2)

    expect(within(windows[0]).getByText('13:00 – 16:00')).toBeInTheDocument()
    expect(within(windows[0]).getByText('Buena')).toBeInTheDocument()
    expect(within(windows[0]).getByText('Marea subiendo')).toBeInTheDocument()

    expect(within(windows[1]).getByText('20:00 – 23:00')).toBeInTheDocument()
    expect(within(windows[1]).getByText('Muy buena')).toBeInTheDocument()
    expect(within(windows[1]).getByText('Atardecer')).toBeInTheDocument()
  })

  it('muestra el próximo atardecer (hoy) y el próximo amanecer (mañana), por orden de hora', () => {
    renderWithProviders(<BestHoursCard bestHours={conditions.bestHours} daylight={conditions.daylight} now={now} />)
    expect(screen.getByText('Atardecer 21:46 · Amanecer mañana 06:41')).toBeInTheDocument()
  })

  it('dice "mañana" en las franjas del día siguiente', () => {
    const bestHours = {
      maxScore: 5,
      windows: [{ start: '2026-07-16T05:00', end: '2026-07-16T08:00', rating: 'muy buena' as const, score: 4, reasons: ['Amanecer'] }],
    }
    renderWithProviders(<BestHoursCard bestHours={bestHours} daylight={conditions.daylight} now={now} />)
    expect(screen.getByText('mañana 05:00 – 08:00')).toBeInTheDocument()
  })

  it('si no hay ninguna hora buena, lo explica', () => {
    renderWithProviders(<BestHoursCard bestHours={{ maxScore: 5, windows: [] }} daylight={[]} now={now} />)
    expect(screen.getByText(/No hay buenas horas en las próximas 24 horas/)).toBeInTheDocument()
    expect(screen.queryByText(/Amanecer/)).not.toBeInTheDocument()
  })
})

describe('HourlyForecast con las mejores horas', () => {
  it('marca en verde solo las horas de las franjas (desde el inicio hasta antes del final)', () => {
    const hours = Array.from({ length: 6 }, (_, h) => makeHour(h)) // 12:00 a 17:00
    const windows = [{ start: '2026-07-15T13:00', end: '2026-07-15T15:00', rating: 'buena' as const, score: 3, reasons: [] }]
    renderWithProviders(<HourlyForecast hours={hours} bestWindows={windows} />)

    // La lista por horas es la lista ordenada (<ol>); la otra es el resumen
    const items = within(document.querySelector('ol')!).getAllByRole('listitem')
    const marked = items.filter((item) => within(item).queryByText('Buena hora'))
    expect(marked.map((item) => item.querySelector('p')!.textContent)).toEqual(['13:00', '14:00'])
    expect(marked[0]).toHaveClass('border-green-500')
    expect(screen.getByText('Las horas con borde verde son las mejores para pescar.')).toBeInTheDocument()
  })

  it('sin mejores horas no marca ninguna ni muestra la leyenda', () => {
    renderWithProviders(<HourlyForecast hours={[makeHour(0), makeHour(1)]} />)
    expect(screen.queryByText('Buena hora')).not.toBeInTheDocument()
    expect(screen.queryByText(/borde verde/)).not.toBeInTheDocument()
  })
})
