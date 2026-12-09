import type { FanSpeed, Mode, Scene } from './types'

export const TEMP_MIN = 16
export const TEMP_MAX = 30

export const MODE_LABEL: Record<Mode, string> = { cool: 'Frío', heat: 'Calor', dry: 'Seco', fan: 'Ventilar' }
export const FAN_LABEL: Record<FanSpeed, string> = { 0: 'Auto', 1: 'Bajo', 2: 'Medio', 3: 'Alto' }
export const DAY_SHORT = ['L', 'M', 'X', 'J', 'V', 'S', 'D'] as const // X = miércoles, como en iOS

/** Paleta por modo: [claro, oscuro, fondo suave] */
export const MODE_TONE: Record<Mode, { from: string; to: string; soft: string; text: string }> = {
  cool: { from: '#7DD3FC', to: '#2563EB', soft: '#E0EDFF', text: '#1D4ED8' },
  heat: { from: '#FDBA74', to: '#EA580C', soft: '#FFEBD9', text: '#C2410C' },
  dry: { from: '#5EEAD4', to: '#0D9488', soft: '#D7F5EF', text: '#0F766E' },
  fan: { from: '#C4B5FD', to: '#7C3AED', soft: '#EDE7FE', text: '#6D28D9' },
}

export const SCENES: Scene[] = [
  { id: 'sleep', name: 'Dormir', hint: '26° · bajo · 2 h', apply: { target: 26, mode: 'cool', fan: 1, swing: false, timerMin: 120 } },
  { id: 'eco', name: 'Eco', hint: '25° · auto', apply: { target: 25, mode: 'cool', fan: 0 } },
  { id: 'turbo', name: 'Turbo', hint: '18° · alto', apply: { target: 18, mode: 'cool', fan: 3, swing: true } },
  { id: 'home', name: 'Llegando', hint: '24° · medio', apply: { target: 24, mode: 'cool', fan: 2, swing: true } },
]

export const TIMER_OPTIONS = [0, 30, 60, 120] as const

/** Costo aproximado del kWh (ARS) y consumo medio del equipo (kW) */
export const KWH_PRICE = 129
export const AC_KW = 1.2
