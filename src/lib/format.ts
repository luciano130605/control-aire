export const fmt1 = (n: number) => n.toFixed(1).replace('.', ',')
export const money = (n: number) => '$' + Math.round(n).toLocaleString('es-AR')
export const pad = (n: number) => String(n).padStart(2, '0')

export function shiftTime(time: string, minutes: number) {
  const [h = 0, m = 0] = time.split(':').map(Number)
  const t = (((h * 60 + m + minutes) % 1440) + 1440) % 1440
  return `${pad(Math.floor(t / 60))}:${pad(t % 60)}`
}

export function duration(ms: number) {
  const total = Math.max(0, Math.round(ms / 60000))
  const h = Math.floor(total / 60)
  const m = total % 60
  return h ? `${h} h ${pad(m)} min` : `${m} min`
}

/** Fecha local como YYYY-MM-DD (no usa UTC). */
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const uid = () => Math.random().toString(36).slice(2, 9)
