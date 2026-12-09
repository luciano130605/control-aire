import { AnimatePresence, motion } from 'motion/react'
import { useNow } from '../../hooks/useNow'
import { MODE_TONE } from '../../lib/constants'
import { dayKey, duration } from '../../lib/format'
import { nextRun, weekday } from '../../lib/schedule'
import type { Room, Schedule } from '../../lib/types'

const toMin = (t: string) => {
  const [h = 0, m = 0] = t.split(':').map(Number)
  return h * 60 + m
}

/** Resumen arriba de la lista: próximo horario, cuántos activos y el día de hoy. */
export function ScheduleSummary({ schedules, rooms }: { schedules: Schedule[]; rooms: Room[] }) {
  const now = useNow(15000)
  const next = nextRun(schedules, now)
  const active = schedules.filter((s) => s.enabled).length
  const total = schedules.length
  const nowMin = now.getHours() * 60 + now.getMinutes()
  const today = schedules
    .filter((s) => s.enabled && s.days[weekday(now)])
    .map((s) => ({ s, at: toMin(s.time), skipped: s.skipDate === dayKey(now) }))
    .sort((a, b) => a.at - b.at)
  const pending = today.filter((e) => e.at > nowMin && !e.skipped).length
  const roomName = (id: string) => rooms.find((r) => r.id === id)?.name ?? ''

  const R = 20
  const C = 2 * Math.PI * R
  const tone = next ? MODE_TONE[next.s.mode] : MODE_TONE.cool

  return (
    <div className="grid grid-cols-[1.25fr_0.9fr_1fr] overflow-hidden rounded-[24px] border border-line bg-card">
      {/* próximo */}
      <div className="flex flex-col justify-between gap-1.5 p-3.5">
        <span className="text-[11.5px] font-medium text-mute">Próximo</span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={next ? `${next.s.id}` : 'none'} initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}>
            {next ? (
              <>
                <div className="display text-[26px] leading-none font-semibold tabular-nums">{next.s.time}</div>
                <div className="mt-1 truncate text-[12px] font-semibold" style={{ color: next.s.action === 'on' ? tone.text : '#4B4E55' }}>
                  {next.s.action === 'on' ? 'Encender' : 'Apagar'} · {roomName(next.s.roomId).toLowerCase()}
                </div>
              </>
            ) : (
              <div className="text-[14px] font-semibold text-mute">Nada programado</div>
            )}
          </motion.div>
        </AnimatePresence>
        {next && <span className="text-[11.5px] font-medium text-mute tabular-nums">en {duration(next.inMin * 60000)}</span>}
      </div>

      {/* activos */}
      <div className="flex flex-col justify-between gap-1.5 border-l border-line p-3.5">
        <span className="text-[11.5px] font-medium text-mute">Activos</span>
        <div className="relative grid size-[50px] place-items-center">
          <svg width="50" height="50" viewBox="0 0 50 50" className="absolute inset-0 -rotate-90" aria-hidden>
            <circle cx="25" cy="25" r={R} fill="none" stroke="var(--color-ring)" strokeWidth="5" />
            <motion.circle cx="25" cy="25" r={R} fill="none" stroke="#3B82F6" strokeWidth="5" strokeLinecap="round" strokeDasharray={C} initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - (total ? active / total : 0)) }} transition={{ type: 'spring', stiffness: 90, damping: 18 }} />
          </svg>
          <span className="text-[14px] font-bold tabular-nums">
            {active}
            <span className="text-[11px] text-mute">/{total}</span>
          </span>
        </div>
        <span className="text-[11.5px] font-semibold text-ice">{active === total ? 'todos' : `${total - active} en pausa`}</span>
      </div>

      {/* hoy: línea de 24 h con los horarios del día */}
      <div className="flex flex-col justify-between gap-1.5 border-l border-line p-3.5">
        <span className="text-[11.5px] font-medium text-mute">Hoy</span>
        <div className="display text-[26px] leading-none font-semibold tabular-nums">
          {pending}
          <span className="ml-1 text-[12px] font-semibold tracking-normal text-mute">{pending === 1 ? 'falta' : 'faltan'}</span>
        </div>
        <div className="relative mt-1 h-[14px]" aria-hidden>
          <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[var(--color-ring)]" />
          <motion.div className="absolute top-1/2 left-0 h-[3px] -translate-y-1/2 rounded-full bg-ink/25" initial={{ width: 0 }} animate={{ width: `${(nowMin / 1440) * 100}%` }} transition={{ duration: 0.8 }} />
          {today.map((e, i) => (
            <motion.span
              key={e.s.id}
              className="absolute top-1/2 size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
              style={{
                left: `${(e.at / 1440) * 100}%`,
                borderColor: e.s.action === 'on' ? MODE_TONE[e.s.mode].to : '#7A7D85',
                background: e.skipped ? 'var(--color-card)' : e.at <= nowMin ? 'var(--color-card)' : e.s.action === 'on' ? MODE_TONE[e.s.mode].to : '#7A7D85',
                opacity: e.skipped ? 0.45 : 1,
              }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 18, delay: 0.3 + i * 0.08 }}
            />
          ))}
        </div>
        <span className="flex justify-between text-[10px] font-semibold text-mute/70 tabular-nums">
          <span>00</span>
          <span>12</span>
          <span>24</span>
        </span>
      </div>
    </div>
  )
}
