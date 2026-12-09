import { gsap } from 'gsap'
import { Flip } from 'gsap/Flip'
import { motion } from 'motion/react'
import { useLayoutEffect, useRef, useState } from 'react'
import { IcoPlus, IcoThermo } from '../../components/icons/Icons'
import { Item, ScreenHeader, Stagger } from '../../components/layout/Stagger'
import { Press } from '../../components/ui/Card'
import { Toggle } from '../../components/ui/Toggle'
import { useToast } from '../../components/ui/Toast'
import { useNow } from '../../hooks/useNow'
import { dayKey } from '../../lib/format'
import { haptic } from '../../lib/haptics'
import type { Schedule } from '../../lib/types'
import { useStore } from '../../store/AppStore'
import { EmptySchedules } from './EmptySchedules'
import { ScheduleItem } from './ScheduleItem'
import { ScheduleSheet } from './ScheduleSheet'
import { ScheduleSummary } from './ScheduleSummary'

gsap.registerPlugin(Flip)

export function ScheduleScreen() {
  const { state, dispatch } = useStore()
  const toast = useToast()
  const now = useNow()
  const today = dayKey(now)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Schedule | null>(null)
  const active = state.schedules.filter((s) => s.enabled).length
  const roomName = (id: string) => state.rooms.find((r) => r.id === id)?.name ?? ''

  /* ---- GSAP Flip: las tarjetas se deslizan a su nuevo lugar cuando cambia el orden ---- */
  const listRef = useRef<HTMLUListElement>(null)
  const flipState = useRef<Flip.FlipState | null>(null)
  const highlight = useRef<string | null>(null)

  const withFlip = (fn: () => void, focusId?: string) => {
    if (listRef.current) flipState.current = Flip.getState(listRef.current.querySelectorAll('[data-flip-id]'))
    highlight.current = focusId ?? null
    fn()
  }

  useLayoutEffect(() => {
    const st = flipState.current
    const list = listRef.current
    if (!st || !list) return
    flipState.current = null
    Flip.from(st, {
      targets: list.querySelectorAll('[data-flip-id]'),
      duration: 0.65,
      ease: 'power3.inOut',
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.9, y: 12 }, { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: 'back.out(1.6)' }),
    })
    const id = highlight.current
    if (id) {
      const card = list.querySelector(`[data-flip-id="${id}"] .sched-card`)
      if (card) gsap.fromTo(card, { boxShadow: '0 0 0 3px rgba(59,130,246,.6)' }, { boxShadow: '0 0 0 0px rgba(59,130,246,0)', duration: 1.4, delay: 0.5, ease: 'power2.out' })
    }
  }, [state.schedules])

  const openNew = () => {
    haptic()
    setEditing(null)
    setOpen(true)
  }

  const empty = state.schedules.length === 0

  return (
    <div className="pb-8">
      <Stagger>
        <Item>
          <ScreenHeader
            title="Programación"
            subtitle={empty ? 'Sin horarios' : `${active} de ${state.schedules.length} horarios activos`}
            action={
              <Press aria-label="Nuevo horario" onClick={openNew} className="glass grid size-11 place-items-center rounded-full text-white" style={{ background: 'linear-gradient(135deg, #7DD3FC, #2563EB)', borderColor: 'rgba(255,255,255,.45)' }}>
                <IcoPlus size={20} color="#fff" />
              </Press>
            }
          />
        </Item>

        {!empty && (
          <>
           
            <Item className="mb-6">
              <ScheduleSummary schedules={state.schedules} rooms={state.rooms} />
            </Item>

            <Item className="mb-2.5 flex items-baseline justify-between gap-2">
              <h2 className="text-[15px] font-semibold tracking-[-0.2px]">Tus horarios</h2>
              <span className="text-[11.5px] font-medium text-mute">deslizá ← borrar · saltear →</span>
            </Item>
          </>
        )}
      </Stagger>

      {empty ? (
        <EmptySchedules onCreate={openNew} />
      ) : (
        <ul ref={listRef}>
          {state.schedules.map((s, i) => (
            <ScheduleItem
              index={i}
              key={s.id}
              s={s}
              roomName={roomName(s.roomId)}
              skippedToday={s.skipDate === today}
              onToggle={() => {
                dispatch({ type: 'schedule/toggle', id: s.id })
                toast(s.enabled ? 'Horario pausado' : 'Horario activado')
              }}
              onEdit={() => {
                setEditing(s)
                setOpen(true)
              }}
              onSkip={() => {
                const skipping = s.skipDate !== today
                dispatch({ type: 'schedule/skip', id: s.id, day: today })
                toast(skipping ? `Hoy no corre el de las ${s.time}` : `El de las ${s.time} vuelve a correr hoy`)
              }}
              onRemove={() => {
                haptic(12)
                withFlip(() => dispatch({ type: 'schedule/remove', id: s.id }))
                toast('Horario eliminado')
              }}
            />
          ))}
        </ul>
      )}

      <motion.div layout className="mt-5 rounded-[24px] border border-line bg-card p-4">
        <div className="flex items-center gap-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-[#FFE4E6]">
            <IcoThermo size={24} />
          </span>
          <div className="flex-1">
            <div className="text-[12px] font-medium text-mute">Regla automática</div>
            <div className="text-[15px] font-semibold">Si la pieza pasa 28°, encender</div>
          </div>
          <Toggle tone="blue" checked={state.autoRule} onChange={() => dispatch({ type: 'settings/autoRule' })} label="Regla automática" />
        </div>
      </motion.div>

      <ScheduleSheet
        open={open}
        editing={editing}
        rooms={state.rooms}
        defaultRoomId={state.activeRoomId}
        onClose={() => setOpen(false)}
        onSave={(s) => {
          setOpen(false)
          // esperar a que cierre la hoja para que se vea la tarjeta moverse
          window.setTimeout(() => withFlip(() => dispatch(editing ? { type: 'schedule/update', schedule: s } : { type: 'schedule/add', schedule: s }), s.id), 260)
          toast(editing ? 'Horario actualizado' : 'Horario guardado')
        }}
        onDelete={(id) => {
          setOpen(false)
          window.setTimeout(() => withFlip(() => dispatch({ type: 'schedule/remove', id })), 260)
          toast('Horario eliminado')
        }}
      />
    </div>
  )
}
