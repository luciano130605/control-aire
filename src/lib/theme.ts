import { MODE_TONE } from './constants'
import type { Mode } from './types'

/** Fondo suave del modo. */
export const modeSoft = (m: Mode) => MODE_TONE[m].soft
/** Color de texto del modo. */
export const modeText = (m: Mode) => MODE_TONE[m].text
