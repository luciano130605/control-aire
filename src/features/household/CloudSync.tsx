import { useEffect, useRef, useSyncExternalStore } from 'react'
import { useToast } from '../../components/ui/Toast'
import { applyShared, cloud, connectLive, getSession, setSession, subscribeSession, toShared, type Shared } from '../../lib/cloud'
import { READONLY_EVENT, useStore } from '../../store/AppStore'

export const useSession = () => useSyncExternalStore(subscribeSession, getSession, getSession)

/**
 * Mantiene la casa compartida sincronizada:
 * baja el estado al abrir, sube cada cambio (con una pequeña demora) y escucha a los demás en vivo.
 */
export function CloudSync() {
  const { state, dispatch } = useStore()
  const session = useSession()
  const toast = useToast()
  const last = useRef<string | null>(null) // último estado compartido que ya está en el servidor
  const ready = useRef(false)
  const stateRef = useRef(state)
  stateRef.current = state

  /** Aplica lo que llegó del servidor y recuerda cómo queda, para no volver a subirlo. */
  const applyRemote = (shared: Partial<Shared>) => {
    last.current = JSON.stringify(toShared(applyShared(stateRef.current, shared)))
    dispatch({ type: 'sync/apply', shared })
  }

  // aviso cuando alguien con "solo ver" intenta cambiar algo
  useEffect(() => {
    // va después del aviso propio del botón, para que este sea el que queda a la vista
    const on = () => window.setTimeout(() => toast('Tenés permiso solo para ver'), 0)
    window.addEventListener(READONLY_EVENT, on)
    return () => window.removeEventListener(READONLY_EVENT, on)
  }, [toast])

  // conexión: bajar la casa + escuchar en vivo
  const homeKey = session ? `${session.homeId}:${session.token}` : ''
  useEffect(() => {
    const s = getSession()
    if (!s) return
    ready.current = false
    last.current = null
    let alive = true

    const kicked = () => {
      setSession(null)
      dispatch({ type: 'app/reset' })
      toast('Ya no tenés acceso a esa casa')
    }
    const refreshMembers = () => cloud.members().then((m) => alive && dispatch({ type: 'member/set', members: m }), () => {})

    cloud.pull().then(
      (r) => {
        if (!alive) return
        if (r.state) applyRemote(r.state)
        else {
          // la casa está vacía en el servidor: se sube lo que hay en este celu
          const mine = toShared(stateRef.current)
          last.current = JSON.stringify(mine)
          if (s.role !== 'view') void cloud.pushState(mine).catch(() => (last.current = null))
        }
        if (r.me.role !== s.role) setSession({ ...s, role: r.me.role })
        void refreshMembers()
        ready.current = true
      },
      (e: { status?: number }) => {
        if (e.status === 401) kicked()
        else ready.current = true // sin red: se sigue local y se reintenta por WebSocket
      },
    )

    const stop = connectLive(
      s,
      (m) => {
        if (m.type === 'state') {
          if (m.by !== s.memberId) applyRemote(m.state)
        } else if (m.type === 'members') {
          const me = m.members.find((x) => x.id === s.memberId)
          if (me && me.role !== getSession()?.role) {
            setSession({ ...s, role: me.role })
            toast(me.role === 'view' ? 'Ahora podés solo ver' : 'Ahora podés controlar los aires')
          }
          void refreshMembers()
        } else if (m.type === 'reading') {
          dispatch({ type: 'room/reading', id: m.roomId, temp: m.temp, hum: m.hum })
        }
      },
      () => {},
      kicked,
    )
    return () => {
      alive = false
      stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [homeKey])

  // subir cambios
  const shared = session ? JSON.stringify(toShared(state)) : ''
  useEffect(() => {
    const s = getSession()
    if (!s || !shared) return
    if (shared === last.current || s.role === 'view' || !ready.current) return
    const t = window.setTimeout(() => {
      last.current = shared
      cloud.pushState(JSON.parse(shared)).catch((e: { status?: number }) => {
        if (e.status === 401) setSession(null)
        else last.current = null // se reintenta en el próximo cambio
      })
    }, 450)
    return () => window.clearTimeout(t)
  }, [shared])

  return null
}
