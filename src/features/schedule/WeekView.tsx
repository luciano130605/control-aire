import { motion } from 'motion/react'
import { useMemo } from 'react'
import { Card } from '../../components/ui/Card'
import { Segmented } from '../../components/ui/Segmented'
import { useNow } from '../../hooks/useNow'
import { cn } from '../../lib/cn'
import { DAY_SHORT, MODE_TONE } from '../../lib/constants'
import { weekday, weekSpans } from '../../lib/schedule'
import type { Room, Schedule } from '../../lib/types'

const HOURS_MARKS = [0, 6, 12, 18, 24]

interface Props {
  schedules: Schedule[]
  rooms: Room[]
  roomId: string
  onRoom: (id: string) => void
}

/** Semana de un vistazo: franjas de cuándo queda prendido el aire, por día. */
export function WeekView({ schedules, rooms, roomId, onRoom }: Props) {
  const now = useNow(60000)
  const spans = useMemo(() => weekSpans(schedules, roomId, now), [schedules, roomId, now])
  const today = weekday(now)
  const nowPct = ((now.getHours() * 60 + now.getMinutes()) / 1440) * 100
  const totalMin = spans.flat().reduce((a, s) => a + (s.to - s.from), 0)

  return (
    <Card className="mb-4 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <div className="text-[14.5px] font-semibold">Tu semana</div>
          <div className="text-[12px] font-medium text-mute tabular-nums">
            {totalMin ? `~${Math.round(totalMin / 60)} h de aire prendido` : 'Sin horas programadas'}
          </div>
        </div>
        {rooms.length > 1 && (
          <Segmented size="sm" className="w-[170px]" value={roomId} onChange={onRoom} options={rooms.map((r) => ({ value: r.id, label: r.name }))} />
        )}
      </div>

      <div className="space-y-1.5" data-no-swipe>
        {spans.map((day, d) => (
          <div key={d} className="flex items-center gap-2.5">
            <span className={cn('w-3 text-center text-[11px] font-bold', d === today ? 'text-ink' : 'text-mute/70')}>{DAY_SHORT[d]}</span>
            <div className={cn('relative h-[14px] flex-1 overflow-hidden rounded-full', d === today ? 'bg-[#E9E5DE]' : 'bg-soft')}>
              {day.map((s, i) => (
                <motion.span
                  key={`${roomId}-${d}-${i}-${s.from}-${s.to}`}
                  className="absolute inset-y-0 rounded-full"
                  style={{
                    left: `${(s.from / 1440) * 100}%`,
                    width: `${((s.to - s.from) / 1440) * 100}%`,
                    background: `linear-gradient(90deg, ${MODE_TONE[s.mode].from}, ${MODE_TONE[s.mode].to})`,
                    originX: 0,
                  }}
                  initial={{ scaleX: 0, opacity: 0 }}
                  animate={{ scaleX: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 160, damping: 22, delay: 0.05 + d * 0.06 + i * 0.03 }}
                />
              ))}
              {d === today && <span className="absolute inset-y-[-2px] w-[2px] rounded-full bg-ink" style={{ left: `${nowPct}%` }} aria-label="Ahora" />}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-1.5 ml-[22px] flex justify-between text-[10.5px] font-semibold text-mute/70 tabular-nums">
        {HOURS_MARKS.map((h) => (
          <span key={h}>{String(h).padStart(2, '0')}</span>
        ))}
      </div>
    </Card>
  )
}
