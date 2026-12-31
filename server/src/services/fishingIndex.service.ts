import type { ConditionsSnapshot, CurrentConditions, FishingIndex, FishingLevel } from '../types/conditions.js'

// Índice de pesca orientativo (ver docs/design.md, apartado 8).
// 1. Se valoran el oleaje y el viento constante (medio): manda el más desfavorable,
//    porque los dos afectan a la seguridad y a si se puede pescar.
// 2. Las rachas son momentos puntuales: no deciden la valoración por sí solas,
//    pero si son fuertes la bajan un nivel y se avisa al usuario.
// 3. La tendencia de la presión puede mejorar o empeorar la valoración un nivel.

// Los textos van en español, así que los números se escriben con coma decimal (12,4 y no 12.4),
// igual que en el resto de la interfaz
const num = (value: number) => value.toLocaleString('es-ES', { maximumFractionDigits: 2 })

const LEVELS: FishingLevel[] = ['mala', 'regular', 'buena']

// Umbrales de cada factor: por debajo de "goodBelow" es buena; por encima de "badAbove", mala
const THRESHOLDS = {
  windSpeed: { goodBelow: 20, badAbove: 35 }, // km/h
  windGusts: { goodBelow: 30, badAbove: 50 }, // km/h
  waveHeight: { goodBelow: 1, badAbove: 2 }, // m
}

// Diferencia entre rachas y viento medio a partir de la cual se considera "viento racheado"
const GUSTY_DIFFERENCE = 15 // km/h

type Threshold = { goodBelow: number; badAbove: number }

function levelFor(value: number, { goodBelow, badAbove }: Threshold): FishingLevel {
  if (value < goodBelow) return 'buena'
  if (value > badAbove) return 'mala'
  return 'regular'
}

// Descripción del viento constante en palabras
function describeWind(speed: number): string {
  if (speed < THRESHOLDS.windSpeed.goodBelow) return 'flojo'
  if (speed <= THRESHOLDS.windSpeed.badAbove) return 'moderado'
  return 'fuerte'
}

// Valoración de una hora solo por el mar y el viento (pasos 1 y 2, sin la presión).
// La usa también el cálculo de las mejores horas del día (bestHours.service.ts),
// así las dos valoraciones siguen siempre los mismos umbrales.
export function conditionsLevel(hour: ConditionsSnapshot): FishingLevel {
  const windLevel = levelFor(hour.windSpeed, THRESHOLDS.windSpeed)
  const waveLevel = hour.marine ? levelFor(hour.marine.waveHeight, THRESHOLDS.waveHeight) : 'buena'
  let levelIndex = Math.min(LEVELS.indexOf(windLevel), LEVELS.indexOf(waveLevel))
  const gustsLevel = levelFor(hour.windGusts, THRESHOLDS.windGusts)
  if (gustsLevel !== 'buena' && LEVELS.indexOf(gustsLevel) < levelIndex) levelIndex -= 1
  return LEVELS[levelIndex]
}

export function calculateFishingIndex(current: CurrentConditions): FishingIndex {
  const reasons: string[] = []
  const warnings: string[] = []

  // 1. Viento constante
  const windLevel = levelFor(current.windSpeed, THRESHOLDS.windSpeed)
  reasons.push(`Viento constante de ${num(current.windSpeed)} km/h, ${describeWind(current.windSpeed)} (${windLevel})`)

  // 1. Oleaje (solo si hay datos marinos)
  let waveLevel: FishingLevel = 'buena'
  if (current.marine) {
    waveLevel = levelFor(current.marine.waveHeight, THRESHOLDS.waveHeight)
    reasons.push(`Olas de ${num(current.marine.waveHeight)} m (${waveLevel})`)
  }

  // Manda el más desfavorable de los dos
  let levelIndex = Math.min(LEVELS.indexOf(windLevel), LEVELS.indexOf(waveLevel))

  // 2. Rachas: momentos puntuales en los que el viento sopla más fuerte
  const gustsLevel = levelFor(current.windGusts, THRESHOLDS.windGusts)
  const isGusty = current.windGusts - current.windSpeed >= GUSTY_DIFFERENCE

  if (gustsLevel !== 'buena') {
    // Rachas fuertes: si son peores que el resto de condiciones, bajan un nivel como mucho
    if (LEVELS.indexOf(gustsLevel) < levelIndex) {
      levelIndex -= 1
      reasons.push(`Rachas puntuales de hasta ${num(current.windGusts)} km/h (${gustsLevel}): bajan la valoración un nivel`)
    } else {
      reasons.push(`Rachas puntuales de hasta ${num(current.windGusts)} km/h (${gustsLevel})`)
    }
    // En cualquier caso se avisa, explicando la diferencia entre viento constante y rachas
    warnings.push(
      `El viento es ${describeWind(current.windSpeed)} la mayor parte del tiempo (${num(current.windSpeed)} km/h), ` +
        `pero puede haber rachas puntuales de hasta ${num(current.windGusts)} km/h que dificulten el lance o muevan el sedal en algunos momentos.`,
    )
  } else if (isGusty) {
    reasons.push(`Viento racheado: rachas puntuales de hasta ${num(current.windGusts)} km/h`)
  } else {
    reasons.push(`Rachas de hasta ${num(current.windGusts)} km/h, sin cambios bruscos de viento`)
  }

  // 3. Presión: bajando suavemente mejora un nivel; subiendo rápido empeora un nivel.
  // Si el mar o el viento ya hacen la valoración "mala", la presión no la mejora.
  const change = current.pressureChange3h
  if (current.pressureTrend === 'baja' && change >= -3) {
    if (levelIndex > 0) levelIndex = Math.min(levelIndex + 1, LEVELS.length - 1)
    reasons.push(`Presión bajando suavemente (${num(change)} hPa en 3 h): favorable`)
  } else if (change >= 2) {
    levelIndex = Math.max(levelIndex - 1, 0)
    reasons.push(`Presión subiendo rápido (+${num(change)} hPa en 3 h): desfavorable`)
  } else if (change < -3) {
    reasons.push(`Presión bajando muy rápido (${num(change)} hPa en 3 h): posible cambio de tiempo`)
    warnings.push('La presión está bajando muy rápido: puede acercarse un cambio de tiempo.')
  } else {
    reasons.push(`Presión ${current.pressureTrend} (${num(change)} hPa en 3 h)`)
  }

  return { level: LEVELS[levelIndex], reasons, warnings }
}
