import { describe, expect, it } from 'vitest'
import { calculateTide } from './tide.service.js'

// Serie horaria de prueba: 48 horas desde las 00:00 del 15/07/2026
const times = Array.from({ length: 48 }, (_, h) => {
  const date = new Date(Date.UTC(2026, 6, 15, h))
  return date.toISOString().slice(0, 16)
})

// Marea de 12,42 horas: pleamar a las "phase" horas, con la amplitud indicada
const tide = (amplitude: number, phase = 0) =>
  times.map((_, h) => amplitude * Math.cos((2 * Math.PI * (h - phase)) / 12.42))

describe('calculateTide', () => {
  it('encuentra pleamares y bajamares alternadas', () => {
    const info = calculateTide(times, tide(1.5), 8)!
    expect(info.events.length).toBeGreaterThanOrEqual(3)
    info.events.forEach((event, i) => {
      if (i > 0) expect(event.type).not.toBe(info.events[i - 1].type)
    })
  })

  it('calcula la hora de la pleamar entre dos horas en punto (redondeada a 5 minutos)', () => {
    // Pleamar a las 12,42 h desde el principio: hacia las 12:25
    const info = calculateTide(times, tide(1.5), 8)!
    const high = info.events.find((event) => event.type === 'pleamar')!
    expect(high.time).toBe('2026-07-15T12:25')
    expect(high.height).toBeCloseTo(1.5, 1)
  })

  it('dice cuánto sube o baja el agua: con amplitud de 1,5 m son unos 3 m', () => {
    const info = calculateTide(times, tide(1.5), 8)!
    for (const event of info.events) expect(event.change).toBeCloseTo(3, 0)
    expect(info.range).toBeCloseTo(3, 0)
    expect(info.significant).toBe(true)
  })

  it('sabe si la marea sube o baja', () => {
    // A las 3 h la marea viene de la pleamar (0 h) y va hacia la bajamar (6,21 h): bajando
    expect(calculateTide(times, tide(1.5), 3)!.state).toBe('bajando')
    // A las 9 h va hacia la pleamar de las 12,42 h: subiendo
    expect(calculateTide(times, tide(1.5), 9)!.state).toBe('subiendo')
  })

  it('a menos de una hora de una pleamar, el estado es "pleamar"', () => {
    expect(calculateTide(times, tide(1.5), 12)!.state).toBe('pleamar')
  })

  it('una marea de pocos centímetros (Mediterráneo) no es significativa', () => {
    const info = calculateTide(times, tide(0.1), 8)!
    expect(info.significant).toBe(false)
  })

  it('no devuelve marea si faltan datos del nivel del mar', () => {
    const levels: (number | null)[] = tide(1.5)
    levels[10] = null
    expect(calculateTide(times, levels, 8)).toBeUndefined()
    expect(calculateTide(times, [], 8)).toBeUndefined()
  })

  it('solo devuelve las próximas mareas (como mucho 4)', () => {
    const info = calculateTide(times, tide(1.5), 20)!
    expect(info.events.length).toBeLessThanOrEqual(4)
    for (const event of info.events) expect(event.time > times[19]).toBe(true)
  })
})
