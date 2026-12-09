import { motion } from 'motion/react'
import { useRef, useState } from 'react'
import { IcoGear, IcoMinus, IcoPlus, IcoPower } from '../../components/icons/Icons'
import { Item, Stagger } from '../../components/layout/Stagger'
import { Press } from '../../components/ui/Card'
import { useToast } from '../../components/ui/Toast'
import { useHoldRepeat } from '../../hooks/useHoldRepeat'
import { useNow } from '../../hooks/useNow'
import { cn } from '../../lib/cn'
import { MODE_LABEL, MODE_TONE } from '../../lib/constants'
import { duration } from '../../lib/format'
import { haptic } from '../../lib/haptics'
import { nextRun } from '../../lib/schedule'
import type { Room } from '../../lib/types'
import { useStore } from '../../store/AppStore'
import { AddRoomSheet } from './AddRoomSheet'
import { Dial } from './Dial'
import { DisconnectedRoom } from './DisconnectedRoom'
import { ModeGrid } from './ModeGrid'
import { MoreSettingsSheet } from './MoreSettingsSheet'
import { Readings } from './Readings'
import { RoomMenu, type MenuAnchor } from './RoomMenu'
import { RoomSwitcher } from './RoomSwitcher'
import { SettingsSummary } from './SettingsSummary'
import { TempPickerSheet } from './TempPickerSheet'
import { SplitUnit } from './SplitUnit'

function greeting(h: number) {
  return h < 6 ? 'Buenas noches' : h < 13 ? 'Buen día' : h < 20 ? 'Buenas tardes' : 'Buenas noches'
}

export function ControlScreen({ onOpenDevice }: { onOpenDevice: () => void }) {
  const { state, room, dispatch } = useStore()
  const toast = useToast()
  const now = useNow(1000)
  const [more, setMore] = useState(false)
  const [adding, setAdding] = useState(false)
  const [editingRoom, setEditingRoom] = useState<Room | null>(null)
  const [menu, setMenu] = useState<MenuAnchor | null>(null)
  const offline = room.connected === false

  const removeRoom = (r: Room) => {
    if (state.rooms.length <= 1) return toast('Tiene que quedar al menos un aire')
    haptic(14)
    dispatch({ type: 'room/remove', id: r.id })
    toast(`${r.name} eliminado`)
  }
  const [picker, setPicker] = useState(false)
  const tone = MODE_TONE[room.mode]
  const next = nextRun(state.schedules.filter((s) => s.roomId === room.id), now)

  // la temperatura más reciente, para avisar al soltar el botón
  const latest = useRef(room.target)
  latest.current = room.target
  const announce = () => toast(`Temperatura en ${latest.current}°`)
  const minus = useHoldRepeat(() => {
    haptic(6)
    dispatch({ type: 'room/step', delta: -1 })
  }, announce)
  const plus = useHoldRepeat(() => {
    haptic(6)
    dispatch({ type: 'room/step', delta: 1 })
  }, announce)


  return (
    <div className="pb-6">
      <Stagger>
        <Item className="flex items-center justify-between pt-3 pb-3">
          <div>
            <p className="text-[13px] font-medium text-mute">{greeting(now.getHours())}</p>
            <h1 className="text-[28px] leading-tight font-bold tracking-[-0.8px]">{room.name}</h1>
          </div>
          <div className="flex items-center gap-2">
            {!offline && (
            <motion.button
              type="button"
              role="switch"
              aria-checked={room.on}
              aria-label={room.on ? 'Apagar aire' : 'Encender aire'}
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                haptic(18)
                dispatch({ type: 'room/toggle' })
                toast(room.on ? 'Aire apagado' : 'Aire encendido')
              }}
              className={cn('glass flex h-11 items-center gap-2 rounded-full pr-4 pl-1.5 text-[13.5px] font-semibold transition-colors', room.on ? 'text-white' : 'text-ink')}
              style={room.on ? { background: `linear-gradient(135deg, ${tone.from}, ${tone.to})`, borderColor: 'rgba(255,255,255,.45)' } : undefined}
            >
              <motion.span
                className={cn('grid size-8 place-items-center rounded-full', room.on ? 'bg-white/25' : 'bg-ink/8')}
                animate={{ rotate: room.on ? 0 : -90 }}
                transition={{ type: 'spring', stiffness: 300, damping: 18 }}
              >
                <IcoPower size={17} color={room.on ? '#fff' : 'var(--color-ink)'} />
              </motion.span>
              {room.on ? 'Encendido' : 'Apagado'}
            </motion.button>
            )}
            <Press onClick={onOpenDevice} aria-label="Configuración del equipo" className="glass grid size-11 place-items-center rounded-full">
              <IcoGear size={22} />
            </Press>
          </div>
        </Item>

        <Item>
          <RoomSwitcher
            onAdd={() => {
              setEditingRoom(null)
              setAdding(true)
            }}
            onMenu={setMenu}
          />
        </Item>

        {offline ? (
          <Item key={room.id}>
            <DisconnectedRoom
              room={room}
              onConnected={() => {
                dispatch({ type: 'room/connect', id: room.id })
                toast(`${room.name} conectado`)
              }}
              onRemove={() => removeRoom(room)}
            />
          </Item>
        ) : (
          <>
        {/* split + dial */}
        <Item className="relative mt-3">
          <SplitUnit room={room} />
          <div className="relative -mt-3">
            <Dial room={room} onChange={(t) => dispatch({ type: 'room/temp', value: t })} onCommit={(t) => toast(`Temperatura en ${t}°`)} onPickNumber={() => setPicker(true)} />
          </div>
          {/* − / + en una cápsula de vidrio, debajo del dial */}
          <div className={cn('relative -mt-12 flex justify-center transition-opacity', !room.on && 'pointer-events-none opacity-40')} data-no-swipe>
            <div className="glass flex items-center gap-1 rounded-full p-1.5">
              <Press aria-label="Bajar temperatura (mantené para bajar rápido)" disabled={!room.on} {...minus} className="grid h-12 w-[62px] touch-none place-items-center rounded-full active:bg-black/5">
                <IcoMinus size={22} />
              </Press>
              <span aria-hidden className="h-6 w-px bg-ink/10" />
              <Press aria-label="Subir temperatura (mantené para subir rápido)" disabled={!room.on} {...plus} className="grid h-12 w-[62px] touch-none place-items-center rounded-full active:bg-black/5">
                <IcoPlus size={22} />
              </Press>
            </div>
          </div>
        </Item>

        {/* lecturas */}
        <Item className="mt-5">
          <Readings room={room} />
        </Item>

        <div className={cn('transition-opacity duration-300', !room.on && 'pointer-events-none opacity-40')}>
          <Item className="mt-6">
            <h2 className="mb-2.5 text-[15px] font-semibold tracking-[-0.2px]">Modo</h2>
            <ModeGrid
              value={room.mode}
              onChange={(m) => {
                if (m === room.mode) return
                haptic()
                dispatch({ type: 'room/patch', patch: { mode: m, target: m === 'heat' && room.target < 24 ? 24 : room.target } })
                toast(`Modo ${MODE_LABEL[m].toLowerCase()}`)
              }}
            />
          </Item>

          <Item className="mt-6">
            <SettingsSummary room={room} onOpen={() => setMore(true)} />
          </Item>
        </div>

        <Item className="mt-4 flex items-center justify-center gap-1.5 text-[12.5px] font-medium text-mute">
          {next ? (
            <>
              Próximo: <b className="font-semibold text-ink">{next.s.action === 'on' ? 'encender' : 'apagar'} {next.s.time}</b> · en {duration(next.inMin * 60000)}
            </>
          ) : (
            'Sin horarios activos para esta pieza'
          )}
        </Item>
          </>
        )}
      </Stagger>


      <MoreSettingsSheet open={more} onClose={() => setMore(false)} />
      <AddRoomSheet
        open={adding}
        editing={editingRoom}
        taken={state.rooms.map((r) => r.name)}
        onClose={() => setAdding(false)}
        onSave={(r) => {
          setAdding(false)
          if (editingRoom) {
            dispatch({ type: 'room/update', id: r.id, patch: { name: r.name, brand: r.brand } })
            toast('Cambios guardados')
          } else {
            dispatch({ type: 'room/add', room: r })
            toast(`${r.name} agregado`)
          }
        }}
        onDelete={(r) => {
          setAdding(false)
          removeRoom(r)
        }}
      />
      <RoomMenu
        anchor={menu}
        onClose={() => setMenu(null)}
        onEdit={(r) => {
          setMenu(null)
          setEditingRoom(r)
          setAdding(true)
        }}
        onDelete={(r) => {
          setMenu(null)
          removeRoom(r)
        }}
      />
      <TempPickerSheet
        open={picker}
        value={room.target}
        mode={room.mode}
        onClose={() => setPicker(false)}
        onPick={(t) => {
          dispatch({ type: 'room/temp', value: t })
          setPicker(false)
          toast(`Temperatura en ${t}°`)
        }}
      />
    </div>
  )
}
