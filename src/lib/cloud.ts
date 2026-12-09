/**
 * Casa compartida en la nube (backend control-aire-back).
 *
 * - Sin VITE_API_URL la app funciona 100% local, como siempre.
 * - Al invitar a alguien se crea la casa en el servidor y se sube el estado.
 * - Quien abre el link ?invitacion=CODIGO se une, baja la casa y queda sincronizado en vivo por WebSocket.
 */
import type { AppState, Member, Room } from './types'

export const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '') || ''
export const cloudEnabled = () => Boolean(API_URL)

export type Role = Member['role']
export interface Session {
  homeId: string
  memberId: string
  token: string
  role: Role
}

/* ---------- sesión (guardada en el celu) ---------- */

const KEY = 'frio:cloud:v1'
const listeners = new Set<() => void>()
let session: Session | null = read()

function read(): Session | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Session) : null
  } catch {
    return null
  }
}

export const getSession = () => session
export function setSession(s: Session | null) {
  session = s
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s))
    else localStorage.removeItem(KEY)
  } catch {
    /* sin almacenamiento: dura mientras esté abierta */
  }
  listeners.forEach((l) => l())
}
export const subscribeSession = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

/* ---------- qué se comparte ---------- */

/** Lecturas del sensor: cambian solas cada pocos segundos, no se sincronizan como "cambios". */
const READINGS = ['current', 'humidity', 'compressor'] as const
type SharedRoom = Omit<Room, (typeof READINGS)[number]>

export interface Shared {
  rooms: SharedRoom[]
  schedules: AppState['schedules']
  autoRule: boolean
  tariff: AppState['tariff']
}

export function toShared(s: AppState): Shared {
  return {
    rooms: s.rooms.map(({ current: _c, humidity: _h, compressor: _k, ...r }) => r),
    schedules: s.schedules,
    autoRule: s.autoRule,
    tariff: s.tariff,
  }
}

/** Mezcla lo que llegó del servidor con el estado local, manteniendo las lecturas que ya teníamos. */
export function applyShared(state: AppState, shared: Partial<Shared>): AppState {
  const rooms = shared.rooms?.length
    ? shared.rooms.map((r) => {
        const local = state.rooms.find((x) => x.id === r.id)
        return { current: local?.current ?? r.target + 2, humidity: local?.humidity ?? 50, compressor: local?.compressor, ...r } as Room
      })
    : state.rooms
  return {
    ...state,
    rooms,
    activeRoomId: rooms.some((r) => r.id === state.activeRoomId) ? state.activeRoomId : rooms[0]!.id,
    schedules: shared.schedules ?? state.schedules,
    autoRule: shared.autoRule ?? state.autoRule,
    tariff: { ...state.tariff, ...shared.tariff },
  }
}

/* ---------- API ---------- */

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public body?: unknown,
  ) {
    super(message)
  }
}

async function api<T>(method: string, path: string, body?: unknown, token = session?.token): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers: { ...(body !== undefined && { 'content-type': 'application/json' }), ...(token && { authorization: `Bearer ${token}` }) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Sin conexión con el servidor')
  }
  const data = res.status === 204 ? undefined : await res.json().catch(() => undefined)
  if (!res.ok) throw new ApiError(res.status, (data as { error?: string } | undefined)?.error ?? 'Algo salió mal', data)
  return data as T
}

type ServerMember = { id: string; name: string; role: Role }
type Invite = { code: string; name: string; role: Exclude<Role, 'owner'>; expiresAt: number }

export const toMembers = (members: ServerMember[], invites: Invite[] = []): Member[] => [
  ...members.map((m) => ({ id: m.id, name: m.name, role: m.role })),
  ...invites.map((i) => ({ id: `inv:${i.code}`, name: i.name || 'Invitado', role: i.role, pending: true })),
]

export const cloud = {
  /** Crea la casa en el servidor con el estado actual (la primera vez que se invita a alguien). */
  async createHome(ownerName: string, state: AppState) {
    const r = await api<{ home: { id: string }; member: { id: string; role: Role; token: string } }>('POST', '/api/homes', { ownerName }, '')
    setSession({ homeId: r.home.id, memberId: r.member.id, token: r.member.token, role: r.member.role })
    await cloud.pushState(toShared(state))
    return getSession()!
  },
  async pull() {
    return api<{ state: Partial<Shared> | null; version: number; me: ServerMember; members: ServerMember[] }>('GET', `/api/homes/${session!.homeId}`)
  },
  async pushState(shared: Shared) {
    return api<{ version: number }>('PUT', `/api/homes/${session!.homeId}/state`, { state: shared })
  },
  async members() {
    const r = await api<{ members: ServerMember[]; invites: Invite[] }>('GET', `/api/homes/${session!.homeId}/members`)
    return toMembers(r.members, r.invites)
  },
  async invite(name: string, role: Exclude<Role, 'owner'>) {
    return api<Invite>('POST', `/api/homes/${session!.homeId}/invites`, { name, role })
  },
  async cancelInvite(code: string) {
    return api('DELETE', `/api/homes/${session!.homeId}/invites/${code}`)
  },
  async accept(code: string, name: string) {
    const r = await api<{ home: { id: string }; member: { id: string; role: Role; token: string }; state: Partial<Shared> | null }>(
      'POST',
      `/api/invites/${encodeURIComponent(code.trim().toUpperCase())}/accept`,
      { name },
      '',
    )
    setSession({ homeId: r.home.id, memberId: r.member.id, token: r.member.token, role: r.member.role })
    return r
  },
  async setRole(memberId: string, role: Exclude<Role, 'owner'>) {
    return api('PATCH', `/api/homes/${session!.homeId}/members/${memberId}`, { role })
  },
  async remove(memberId: string) {
    return api('DELETE', `/api/homes/${session!.homeId}/members/${memberId}`)
  },
  leave() {
    setSession(null)
  },
}

/* ---------- tiempo real ---------- */

export type LiveMsg =
  | { type: 'hello'; version: number; role: Role; devices: number }
  | { type: 'state'; state: Partial<Shared>; version: number; by: string }
  | { type: 'members'; members: ServerMember[] }
  | { type: 'device'; online: boolean }
  | { type: 'reading'; roomId: string; temp: number; hum?: number; power?: boolean }

/** WebSocket con reconexión automática. onKicked: el token dejó de valer (te sacaron de la casa). */
export function connectLive(s: Session, onMsg: (m: LiveMsg) => void, onStatus: (online: boolean) => void, onKicked: () => void) {
  let ws: WebSocket | null = null
  let closed = false
  let retry = 0
  let timer: number | undefined
  let ping: number | undefined

  const open = () => {
    const url = `${API_URL.replace(/^http/, 'ws')}/ws?home=${encodeURIComponent(s.homeId)}&token=${encodeURIComponent(s.token)}`
    ws = new WebSocket(url)
    ws.onopen = () => {
      retry = 0
      onStatus(true)
      ping = window.setInterval(() => ws?.readyState === WebSocket.OPEN && ws.send('{"type":"ping"}'), 25_000)
    }
    ws.onmessage = (e) => {
      try {
        onMsg(JSON.parse(String(e.data)) as LiveMsg)
      } catch {
        /* mensaje raro: se ignora */
      }
    }
    ws.onclose = (e) => {
      window.clearInterval(ping)
      onStatus(false)
      if (closed) return
      if (e.code === 4401) return onKicked()
      timer = window.setTimeout(open, Math.min(15_000, 1000 * 2 ** retry++))
    }
  }
  open()
  return () => {
    closed = true
    window.clearTimeout(timer)
    window.clearInterval(ping)
    ws?.close()
  }
}

/* ---------- link de invitación ---------- */

export const INVITE_PARAM = 'invitacion'
export function readInviteCode(): string | null {
  try {
    return new URLSearchParams(window.location.search).get(INVITE_PARAM)?.trim().toUpperCase() || null
  } catch {
    return null
  }
}
export function clearInviteCode() {
  const url = new URL(window.location.href)
  url.searchParams.delete(INVITE_PARAM)
  window.history.replaceState(null, '', url.pathname + url.search + url.hash)
}
