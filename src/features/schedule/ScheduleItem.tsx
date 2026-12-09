import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { useRef } from 'react'
import { IcoPower, IcoTrash } from '../../components/icons/Icons'
import { ModeIcon } from '../../components/icons/ThemedIcons'
import { modeSoft } from '../../lib/theme'
import { Toggle } from '../../components/ui/Toggle'
import { cn } from '../../lib/cn'
import { DAY_SHORT, FAN_LABEL, MODE_LABEL } from '../../lib/constants'
import { daysLabel } from '../../lib/days'
import { haptic } from '../../lib/haptics'
import type { Schedule } from '../../lib/types'

interface Props {
  s: Schedule
  roomName: string
  onToggle: () => void
  onRemove: () => void
  onEdit: () => void
  onSkip: () => void
  skippedToday: boolean
  /** posición en la lista, para la entrada en cascada */
  index?: number
}

const REVEAL = -88 // deslizar a la izquierda: muestra borrar
const SKIP = 92 // deslizar a la derecha: saltear hoy

/** Horario: tocalo para editarlo; deslizalo a la izquierda para borrarlo o a la derecha para saltearlo hoy. */
export function ScheduleItem({ s, roomName, onToggle, onRemove, onEdit, onSkip, skippedToday, index = 0 }: Props) {
  const x = useMotionValue(0)
  const trashScale = useTransform(x, [0, REVEAL], [0.6, 1])
  const trashOpacity = useTransform(x, [-10, REVEAL], [0, 1])
  const skipOpacity = useTransform(x, [10, SKIP * 0.7], [0, 1])
  const skipScale = useTransform(x, [0, SKIP], [0.6, 1])
  // un arrastre no tiene que contar como toque (si no, abriría el editor)
  const dragged = useRef(0)

  return (
    <li className="sched-in relative mb-2.5 list-none" style={{ animationDelay: `${120 + index * 55}ms` }} data-no-swipe data-flip-id={s.id}>
      <motion.div
        aria-hidden
        style={{ opacity: skipOpacity }}
        className="absolute inset-y-0 left-0 flex w-[150px] items-center gap-2 rounded-[24px] bg-gradient-to-r from-[#FBBF24] to-[#F59E0B] pl-4 text-[13px] font-bold text-white"
      >
        <motion.span style={{ scale: skipScale }} className="grid size-8 place-items-center rounded-full bg-white/25">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 15a8 8 0 0 1 14.5-4.6M19 5v5.5h-5.5" />
            <path d="M4 20h9" />
          </svg>
        </motion.span>
        {skippedToday ? 'No saltear' : 'Saltear hoy'}
      </motion.div>
      <motion.button
        aria-label="Borrar horario"
        onClick={onRemove}
        style={{ scale: trashScale, opacity: trashOpacity }}
        className="absolute inset-y-0 right-0 grid w-[78px] place-items-center rounded-[24px] bg-gradient-to-b from-[#FB7185] to-[#E11D48]"
      >
        <IcoTrash size={24} />
      </motion.button>

      <motion.div
        drag="x"
        style={{ x }}
        dragConstraints={{ left: REVEAL, right: 0 }}
        dragElastic={{ left: 0.15, right: 0.55 }}
        onDragStart={() => (dragged.current = Date.now())}
        onTap={(e) => {
          if (Date.now() - dragged.current < 400) return
          // el interruptor tiene su propia acción
          if ((e.target as HTMLElement).closest('button,[role=switch]')) return
          if (x.get() < -10) return animate(x, 0, { type: 'spring', stiffness: 500, damping: 40 })
          haptic(5)
          onEdit()
        }}
        onDragEnd={(_, info) => {
          dragged.current = Date.now()
          if (info.offset.x > SKIP * 0.6) {
            haptic(14)
            onSkip()
            animate(x, 0, { type: 'spring', stiffness: 500, damping: 40 })
            return
          }
          const open = info.offset.x < REVEAL / 2 || info.velocity.x < -400
          if (open) haptic(6)
          animate(x, open ? REVEAL : 0, { type: 'spring', stiffness: 500, damping: 40 })
        }}
        className="sched-card relative flex cursor-pointer touch-pan-y items-center gap-3.5 rounded-[24px] border border-line bg-card p-4"
      >
        <div className={cn('flex min-w-0 flex-1 items-start gap-3.5 transition-opacity duration-300', !s.enabled && 'opacity-45')}>
          <span className="grid size-11 shrink-0 place-items-center rounded-[14px]" style={{ background: s.action === 'on' ? modeSoft(s.mode) : '#1B1D22' }}>
            {s.action === 'on' ? <ModeIcon mode={s.mode} size={24} /> : <IcoPower size={20} color="#9AA0AA" />}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className={cn('display text-[28px] leading-none font-semibold tabular-nums', skippedToday && 'text-mute line-through decoration-2')}>{s.time}</span>
              {skippedToday && <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-bold text-[#B45309]">Salteado hoy</span>}
            </div>
            <div className="mt-1 truncate text-[12.5px] font-medium text-mute">
              {s.action === 'on' ? `Encender · ${MODE_LABEL[s.mode]} ${s.temp}°${s.fan ? ` · ${FAN_LABEL[s.fan]}` : ''}` : 'Apagar'} · {roomName}
            </div>
            {s.label && <div className="truncate text-[12px] text-[#A3A5AB]">{s.label}</div>}
            <div className="mt-2 flex items-center gap-2">
              <span className="flex gap-[3px]" aria-hidden>
                {DAY_SHORT.map((d, i) => (
                  <span key={i} className={cn('w-[11px] text-center text-[11px] font-bold', s.days[i] ? 'text-ice' : 'text-mute/30')}>
                    {d}
                  </span>
                ))}
              </span>
              <span className="truncate text-[12px] font-medium text-mute">{daysLabel(s.days, true)}</span>
            </div>
          </div>
        </div>
        <Toggle checked={s.enabled} onChange={onToggle} label={`Activar horario de las ${s.time}`} />
      </motion.div>
    </li>
  )
}
