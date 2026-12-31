// Tipos que comparte el frontend con el backend.
// En lugar de copiarlos, se importan directamente de la carpeta del servidor:
// así hay UNA sola definición del "contrato" de la API y, si cambia en el backend,
// TypeScript avisa en el frontend de todo lo que haya que adaptar.
//
// Solo se importan tipos ("export type"), que desaparecen al compilar:
// no se mete código del servidor en el frontend.

export type { ApiError } from '../../server/src/types/api'
export type {
  BestHours,
  BestHoursRating,
  BestHoursWindow,
  ConditionsSnapshot,
  CurrentConditions,
  Daylight,
  FishingIndex,
  FishingLevel,
  MarineConditions,
  PressureTrend,
  SpotConditions,
  TideEvent,
  TideInfo,
  TideState,
} from '../../server/src/types/conditions'
export type {
  CreateSpotInput,
  Spot,
  SpotType,
  UpdateSpotInput,
  WaterType,
} from '../../server/src/types/spot'
