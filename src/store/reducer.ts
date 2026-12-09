import { TEMP_MAX, TEMP_MIN } from '../lib/constants'
import { initialState } from './initial'
import { applyShared, type Shared } from '../lib/cloud'
import type { AppState, Member, Room, Schedule, Scene, Tariff } from '../lib/types'

export type Action =
  | { type: 'room/select'; id: string }
  | { type: 'room/add'; room: Room }
  | { type: 'room/connect'; id: string }
  | { type: 'room/update'; id: string; patch: Partial<Pick<Room, 'name' | 'brand'>> }
  | { type: 'room/remove'; id: string }
  | { type: 'room/patch'; patch: Partial<Room> }
  | { type: 'room/temp'; value: number }
  | { type: 'room/step'; delta: number }
  | { type: 'room/toggle' }
  | { type: 'room/timer'; minutes: number }
  | { type: 'room/scene'; scene: Scene }
  | { type: 'schedule/add'; schedule: Schedule }
  | { type: 'schedule/update'; schedule: Schedule }
  | { type: 'schedule/toggle'; id: string }
  | { type: 'schedule/skip'; id: string; day: string }
  | { type: 'schedule/day'; id: string; day: number }
  | { type: 'schedule/remove'; id: string }
  | { type: 'settings/autoRule' }
  | { type: 'settings/notifications' }
  | { type: 'device/firmware'; version: string }
  | { type: 'sim/tick'; now: number }
  | { type: 'tariff/set'; tariff: Partial<Tariff> }
  | { type: 'member/add'; member: Member }
  | { type: 'member/role'; id: string; role: Member['role'] }
  | { type: 'member/remove'; id: string }
  | { type: 'app/reset' }
  | { type: 'device/online'; online: boolean }
  | { type: 'app/setup'; room: Room }
  | { type: 'sync/apply'; shared: Partial<Shared> }
  | { type: 'member/set'; members: Member[] }
  | { type: 'room/reading'; id: string; temp: number; hum?: number }

const clampTemp = (n: number) => Math.min(TEMP_MAX, Math.max(TEMP_MIN, Math.round(n)))

function patchActive(state: AppState, fn: (r: Room) => Room): AppState {
  return { ...state, rooms: state.rooms.map((r) => (r.id === state.activeRoomId ? fn(r) : r)) }
}

/** Un paso de simulación: la pieza se acerca a la temperatura objetivo. */
function simulate(r: Room, now: number): Room {
  if (r.offAt && now >= r.offAt) r = { ...r, on: false, offAt: null }
  let { current, humidity } = r
  // termostato inteligente: corta el compresor medio grado antes y lo vuelve a prender medio grado después
  let compressor = r.on
  if (r.on && r.smart && (r.mode === 'cool' || r.mode === 'heat')) {
    const was = r.compressor !== false
    const d = r.mode === 'cool' ? current - r.target : r.target - current
    compressor = was ? d > -0.4 : d >= 0.4
  }
  const running = r.on && compressor
  if (running && r.mode === 'cool' && current > r.target - 0.5) current -= 0.1
  else if (running && r.mode === 'heat' && current < r.target + 0.5) current += 0.1
  else if (r.on && !compressor) current += r.mode === 'heat' ? -0.05 : 0.05
  else if (!r.on && current < 29.5) current += 0.04
  if (!r.smart && running && r.mode === 'cool') current = Math.max(r.target, current)
  if (!r.smart && running && r.mode === 'heat') current = Math.min(r.target, current)
  if (r.on && r.mode === 'dry' && humidity > 42) humidity -= 1
  if (!r.on && humidity < 60 && Math.random() < 0.2) humidity += 1
  return { ...r, current: Math.round(current * 100) / 100, humidity, compressor }
}

export function reducer(state: AppState, a: Action): AppState {
  switch (a.type) {
    case 'room/select':
      return { ...state, activeRoomId: a.id }
    case 'room/add':
      return { ...state, rooms: [...state.rooms, a.room], activeRoomId: a.room.id }
    case 'room/update':
      return { ...state, rooms: state.rooms.map((r) => (r.id === a.id ? { ...r, ...a.patch } : r)) }
    case 'room/connect':
      return { ...state, rooms: state.rooms.map((r) => (r.id === a.id ? { ...r, connected: true } : r)) }
    case 'room/remove': {
      const rooms = state.rooms.filter((r) => r.id !== a.id)
      return {
        ...state,
        rooms,
        schedules: state.schedules.filter((s) => s.roomId !== a.id),
        activeRoomId: state.activeRoomId === a.id ? (rooms[0]?.id ?? '') : state.activeRoomId,
      }
    }
    case 'room/patch':
      return patchActive(state, (r) => ({ ...r, ...a.patch }))
    case 'room/temp':
      return patchActive(state, (r) => ({ ...r, target: clampTemp(a.value) }))
    case 'room/step':
      return patchActive(state, (r) => (r.on ? { ...r, target: clampTemp(r.target + a.delta) } : r))
    case 'room/toggle':
      return patchActive(state, (r) => ({ ...r, on: !r.on, offAt: null }))
    case 'room/timer':
      return patchActive(state, (r) => ({ ...r, offAt: a.minutes ? Date.now() + a.minutes * 60000 : null }))
    case 'room/scene': {
      const { timerMin, ...apply } = a.scene.apply
      return patchActive(state, (r) => ({
        ...r,
        ...apply,
        on: true,
        offAt: timerMin ? Date.now() + timerMin * 60000 : r.offAt,
      }))
    }
    case 'schedule/add':
      return { ...state, schedules: [...state.schedules, a.schedule].sort((x, y) => x.time.localeCompare(y.time)) }
    case 'schedule/update':
      return { ...state, schedules: state.schedules.map((s) => (s.id === a.schedule.id ? a.schedule : s)).sort((x, y) => x.time.localeCompare(y.time)) }
    case 'schedule/skip':
      return { ...state, schedules: state.schedules.map((s) => (s.id === a.id ? { ...s, skipDate: s.skipDate === a.day ? undefined : a.day } : s)) }
    case 'schedule/toggle':
      return { ...state, schedules: state.schedules.map((s) => (s.id === a.id ? { ...s, enabled: !s.enabled } : s)) }
    case 'schedule/day':
      return {
        ...state,
        schedules: state.schedules.map((s) => {
          if (s.id !== a.id) return s
          const days = [...s.days] as Schedule['days']
          days[a.day] = !days[a.day]
          return { ...s, days }
        }),
      }
    case 'schedule/remove':
      return { ...state, schedules: state.schedules.filter((s) => s.id !== a.id) }
    case 'settings/autoRule':
      return { ...state, autoRule: !state.autoRule }
    case 'settings/notifications':
      return { ...state, notifications: !state.notifications }
    case 'tariff/set':
      return { ...state, tariff: { ...state.tariff, ...a.tariff } }
    case 'member/add':
      return { ...state, members: [...state.members, a.member] }
    case 'member/role':
      return { ...state, members: state.members.map((m) => (m.id === a.id ? { ...m, role: a.role } : m)) }
    case 'member/remove':
      return { ...state, members: state.members.filter((m) => m.id !== a.id) }
    case 'app/setup':
      // primer uso sin datos de ejemplo: solo el aire que cargó la persona
      return { ...state, rooms: [a.room], activeRoomId: a.room.id, schedules: [] }
    case 'app/reset':
      return { ...initialState, device: { ...initialState.device, lastSeen: Date.now() } }
    case 'sync/apply':
      return applyShared(state, a.shared)
    case 'member/set':
      return a.members.length ? { ...state, members: a.members } : state
    case 'room/reading':
      return { ...state, rooms: state.rooms.map((r) => (r.id === a.id ? { ...r, current: a.temp, humidity: a.hum ?? r.humidity } : r)) }
    case 'device/online':
      return { ...state, device: { ...state.device, online: a.online, lastSeen: a.online ? Date.now() : state.device.lastSeen } }
    case 'device/firmware':
      return { ...state, device: { ...state.device, firmware: a.version } }
    case 'sim/tick':
      return {
        ...state,
        rooms: state.rooms.map((r) => (r.connected === false ? r : simulate(r, a.now))),
        device: { ...state.device, lastSeen: state.device.online && Math.random() < 0.6 ? a.now : state.device.lastSeen },
      }
  }
}
