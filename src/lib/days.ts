import type { Schedule } from './types'

type Days = Schedule['days']
export const DAY_NAMES = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'] as const

/** Texto corto para los días elegidos, como en la alarma del iPhone. */
export function daysLabel(d: Days, short = false) {
  const n = d.filter(Boolean).length
  if (n === 7) return short ? 'Todos' : 'Todos los días'
  if (n === 0) return 'Nunca'
  if (n === 5 && d.slice(0, 5).every(Boolean)) return short ? 'Lun a vie' : 'Lunes a viernes'
  if (n === 2 && d[5] && d[6]) return short ? 'Finde' : 'Fines de semana'
  if (short) return `${n} días`
  if (n === 1) return `Cada ${DAY_NAMES[d.indexOf(true)]!.toLowerCase()}`
  return d.flatMap((on, i) => (on ? [DAY_NAMES[i]!.slice(0, 3)] : [])).join(', ')
}
