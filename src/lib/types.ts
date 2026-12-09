export type Mode = 'cool' | 'heat' | 'dry' | 'fan'
export type FanSpeed = 0 | 1 | 2 | 3 // 0 = automático
export type TabId = 'control' | 'schedule' | 'usage' | 'device'
export type Period = 'day' | 'week' | 'month'

export interface Room {
  id: string
  name: string
  brand: string
  on: boolean
  target: number
  current: number
  humidity: number
  mode: Mode
  fan: FanSpeed
  swing: boolean
  /** timestamp (ms) en el que se apaga solo, o null */
  offAt: number | null
  /** false = todavía no tiene un ESP32 vinculado */
  connected?: boolean
  /** termostato inteligente: el ESP32 corta y vuelve a prender para mantener la temperatura */
  smart?: boolean
  /** estado del compresor cuando el termostato lo controla (false = en pausa) */
  compressor?: boolean
}

export interface Schedule {
  id: string
  roomId: string
  time: string // HH:MM
  action: 'on' | 'off'
  mode: Mode
  temp: number
  /** velocidad del ventilador al encender (por defecto, automático) */
  fan?: FanSpeed
  /** lunes → domingo */
  days: [boolean, boolean, boolean, boolean, boolean, boolean, boolean]
  enabled: boolean
  label?: string
  /** día (YYYY-MM-DD) en que se saltea, sin desactivarlo */
  skipDate?: string
}

export interface Device {
  online: boolean
  lastSeen: number
  ip: string
  rssi: number
  protocol: string
  firmware: string
}

export interface Tariff {
  /** precio del kWh en pesos */
  kwhPrice: number
  /** potencia eléctrica media del aire, en kW */
  acKw: number
}

export interface Member {
  id: string
  name: string
  role: 'owner' | 'control' | 'view'
  /** invitación enviada pero todavía no aceptada */
  pending?: boolean
}

export interface AppState {
  rooms: Room[]
  activeRoomId: string
  schedules: Schedule[]
  autoRule: boolean
  notifications: boolean
  device: Device
  tariff: Tariff
  members: Member[]
}

export interface Scene {
  id: string
  name: string
  hint: string
  apply: Partial<Pick<Room, 'target' | 'mode' | 'fan' | 'swing'>> & { timerMin?: number }
}
