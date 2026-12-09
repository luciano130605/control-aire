import type { AppState } from '../lib/types'
import { initialState } from './initial'

/** Se guarda en el celu (localStorage). Si cambia la forma del estado, subir la versión. */
const KEY = 'frio:state:v1'

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return initialState
    const saved = JSON.parse(raw) as Partial<AppState>
    // se mezcla con los valores por defecto: si agregamos campos nuevos, no se rompe lo guardado
    const merged: AppState = {
      ...initialState,
      ...saved,
      tariff: { ...initialState.tariff, ...saved.tariff },
      device: { ...initialState.device, ...saved.device, lastSeen: Date.now() },
      members: saved.members?.length ? saved.members : initialState.members,
      rooms: saved.rooms?.length ? saved.rooms : initialState.rooms,
    }
    if (!merged.rooms.some((r) => r.id === merged.activeRoomId)) merged.activeRoomId = merged.rooms[0]!.id
    return merged
  } catch {
    return initialState
  }
}

let timer: number | undefined
/** Guarda con una pequeña demora para no escribir en cada lectura del sensor. */
export function saveState(state: AppState) {
  window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* sin espacio o almacenamiento bloqueado: la app sigue funcionando sin guardar */
    }
  }, 400)
}

export function clearState() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* nada que borrar */
  }
}
