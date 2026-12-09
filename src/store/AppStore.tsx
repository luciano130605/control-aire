import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type Dispatch, type ReactNode } from 'react'
import { getSession } from '../lib/cloud'
import type { AppState, Room } from '../lib/types'
import { loadState, saveState } from './persist'
import { reducer, type Action } from './reducer'

interface Ctx {
  state: AppState
  dispatch: Dispatch<Action>
  room: Room
}

/** Acciones que no cambian la casa compartida (se permiten siempre). */
const LOCAL_ACTIONS = new Set<Action['type']>(['room/select', 'sim/tick', 'settings/notifications', 'device/online', 'sync/apply', 'member/set', 'room/reading', 'app/reset'])
export const READONLY_EVENT = 'frio:readonly'

const StoreCtx = createContext<Ctx | null>(null)

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, rawDispatch] = useReducer(reducer, undefined, loadState)

  // con permiso "solo ver" se bloquea todo lo que cambia la casa (se avisa con un toast)
  const dispatch = useCallback<Dispatch<Action>>((a) => {
    if (getSession()?.role === 'view' && !LOCAL_ACTIONS.has(a.type)) {
      window.dispatchEvent(new Event(READONLY_EVENT))
      return
    }
    rawDispatch(a)
  }, [])

  // que recuerde todo: cada cambio se guarda en el celu
  useEffect(() => saveState(state), [state])

  // Simulación del ESP32: cada 2 s llega una lectura nueva.
  // En la versión real esto se reemplaza por un WebSocket (ver src/lib/esp32.ts).
  useEffect(() => {
    const id = window.setInterval(() => rawDispatch({ type: 'sim/tick', now: Date.now() }), 2000)
    return () => window.clearInterval(id)
  }, [])

  const room = state.rooms.find((r) => r.id === state.activeRoomId) ?? state.rooms[0]!
  const value = useMemo(() => ({ state, dispatch, room }), [state, dispatch, room])
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

export function useStore() {
  const ctx = useContext(StoreCtx)
  if (!ctx) throw new Error('useStore debe usarse dentro de <AppStoreProvider>')
  return ctx
}
