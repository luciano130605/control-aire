import { dayKey } from './format'
import type { Mode, Schedule } from './types'

const toMin = (time: string) => {
  const [h = 0, m = 0] = time.split(':').map(Number)
  return h * 60 + m
}
/** lunes = 0 … domingo = 6 */
export const weekday = (d: Date) => (d.getDay() + 6) % 7

/** ¿El horario corre en el día `k` días después de `now`? (respeta "saltear hoy") */
const runsOn = (s: Schedule, now: Date, k: number) => s.days[(weekday(now) + k) % 7] && !(k === 0 && s.skipDate === dayKey(now))

/** Próxima ejecución activa a partir de `now`. */
export function nextRun(schedules: Schedule[], now = new Date()) {
  const cur = now.getHours() * 60 + now.getMinutes()
  let best: { s: Schedule; inMin: number } | null = null
  for (const s of schedules) {
    if (!s.enabled) continue
    for (let k = 0; k < 8; k++) {
      if (!runsOn(s, now, k)) continue
      const inMin = k * 1440 + toMin(s.time) - cur
      if (inMin <= 0) continue
      if (!best || inMin < best.inMin) best = { s, inMin }
      break
    }
  }
  return best
}

export interface Span {
  /** minuto de inicio y fin dentro del día (0–1440) */
  from: number
  to: number
  mode: Mode
}

/**
 * Franjas en las que el aire queda prendido cada día de la semana (lunes→domingo),
 * simulando los horarios de una pieza. Lo que queda prendido a la noche sigue al día siguiente.
 */
export function weekSpans(schedules: Schedule[], roomId: string, now = new Date()): Span[][] {
  const today = weekday(now)
  const events = schedules
    .filter((s) => s.enabled && s.roomId === roomId)
    .flatMap((s) =>
      s.days.flatMap((on, d) => (on && !(d === today && s.skipDate === dayKey(now)) ? [{ at: d * 1440 + toMin(s.time), s }] : [])),
    )
    .sort((a, b) => a.at - b.at)

  // estado al empezar el lunes = cómo terminó el domingo
  let state: { on: boolean; mode: Mode } = { on: false, mode: 'cool' }
  for (const e of events) state = { on: e.s.action === 'on', mode: e.s.mode }

  const days: Span[][] = Array.from({ length: 7 }, () => [])
  const push = (from: number, to: number, mode: Mode) => {
    for (let d = Math.floor(from / 1440); d <= Math.floor((to - 1) / 1440) && d < 7; d++) {
      const a = Math.max(from, d * 1440) - d * 1440
      const b = Math.min(to, (d + 1) * 1440) - d * 1440
      if (b > a) days[d]!.push({ from: a, to: b, mode })
    }
  }
  let start = state.on ? 0 : -1
  let mode = state.mode
  for (const e of events) {
    if (start >= 0) push(start, e.at, mode)
    if (e.s.action === 'on') {
      start = e.at
      mode = e.s.mode
    } else start = -1
  }
  if (start >= 0) push(start, 7 * 1440, mode)
  return days
}
