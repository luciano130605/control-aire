import { motion } from 'motion/react'
import { useEffect, useRef, type PointerEvent } from 'react'
import { IcoPlus } from '../../components/icons/Icons'
import { cn } from '../../lib/cn'
import { haptic } from '../../lib/haptics'
import type { Room } from '../../lib/types'
import { useStore } from '../../store/AppStore'
import type { MenuAnchor } from './RoomMenu'

const HOLD_MS = 450

/** Fila de ambientes. Mantener apretado uno abre su menú (editar / eliminar). */
export function RoomSwitcher({ onAdd, onMenu }: { onAdd: () => void; onMenu: (a: MenuAnchor) => void }) {
  const { state, dispatch } = useStore()
  const row = useRef<HTMLDivElement>(null)
  const hold = useRef<{ t?: number; x: number; y: number; fired: boolean }>({ x: 0, y: 0, fired: false })

  const openMenu = (r: Room, el: HTMLElement) => {
    const app = el.closest('.app')?.getBoundingClientRect()
    const b = el.getBoundingClientRect()
    if (!app) return
    haptic(20)
    onMenu({ room: r, x: b.left - app.left, y: b.top - app.top, w: b.width, h: b.height, aw: app.width })
  }
  const startHold = (e: PointerEvent<HTMLButtonElement>, r: Room) => {
    const el = e.currentTarget
    hold.current = { x: e.clientX, y: e.clientY, fired: false, t: window.setTimeout(() => {
      hold.current.fired = true
      openMenu(r, el)
    }, HOLD_MS) }
  }
  const cancelHold = () => window.clearTimeout(hold.current.t)

  // al cambiar de ambiente (o agregar uno), mostrar su pastilla dentro de la fila
  useEffect(() => {
    const el = row.current
    const pill = el?.querySelector<HTMLElement>(`[data-room="${state.activeRoomId}"]`)
    if (!el || !pill) return
    const left = pill.offsetLeft - 20
    const right = pill.offsetLeft + pill.offsetWidth + 20 - el.clientWidth
    if (el.scrollLeft > left) el.scrollTo({ left, behavior: 'smooth' })
    else if (el.scrollLeft < right) el.scrollTo({ left: right + 46, behavior: 'smooth' })
  }, [state.activeRoomId, state.rooms.length])

  return (
    <div ref={row} className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-0.5" data-no-swipe>
      {state.rooms.map((r) => {
        const active = r.id === state.activeRoomId
        const offline = r.connected === false
        return (
          <motion.button
            key={r.id}
            layout
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            data-room={r.id}
            onPointerDown={(e) => startHold(e, r)}
            onPointerMove={(e) => {
              if (Math.hypot(e.clientX - hold.current.x, e.clientY - hold.current.y) > 8) cancelHold()
            }}
            onPointerUp={cancelHold}
            onPointerLeave={cancelHold}
            onPointerCancel={cancelHold}
            onContextMenu={(e) => {
              e.preventDefault()
              cancelHold()
              if (!hold.current.fired) openMenu(r, e.currentTarget)
              hold.current.fired = true
            }}
            onClick={() => {
              if (hold.current.fired) {
                hold.current.fired = false
                return
              }
              haptic(5)
              dispatch({ type: 'room/select', id: r.id })
            }}
            className={cn('relative flex shrink-0 touch-pan-x items-center gap-2 rounded-full border px-4 py-2 text-[13.5px] font-semibold transition-colors [-webkit-touch-callout:none]', active ? 'border-strong text-on-strong' : 'glass border-transparent text-ink/75')}
          >
            {active && <motion.span layoutId="room-pill" className="absolute inset-0 rounded-full bg-strong" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
            <span className={cn('relative size-2 rounded-full', offline ? 'border-[1.5px] border-current opacity-50' : r.on ? 'bg-[#34D399]' : 'bg-[#C4BFB6]')} />
            <span className="relative">{r.name}</span>
            <span className={cn('relative tabular-nums', active ? 'text-on-strong/60' : 'text-mute')}>{offline ? 'sin conexión' : r.on ? `${r.target}°` : 'off'}</span>
          </motion.button>
        )
      })}
      <motion.button
        layout
        whileTap={{ scale: 0.9 }}
        onClick={() => {
          haptic()
          onAdd()
        }}
        aria-label="Agregar otro aire"
        className="glass grid size-[38px] shrink-0 place-items-center rounded-full text-ink"
      >
        <IcoPlus size={18} />
      </motion.button>
    </div>
  )
}
