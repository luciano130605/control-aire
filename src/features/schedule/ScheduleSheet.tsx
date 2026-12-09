import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { ActionRow, Group, Row, SheetBar } from '../../components/ui/IosForm'
import { Segmented } from '../../components/ui/Segmented'
import { Sheet } from '../../components/ui/Sheet'
import { TempRuler } from '../../components/ui/TempRuler'
import { Wheel } from '../../components/ui/Wheel'
import { cn } from '../../lib/cn'
import { MODE_LABEL, MODE_TONE } from '../../lib/constants'
import { DAY_NAMES, daysLabel } from '../../lib/days'
import { pad, uid } from '../../lib/format'
import { haptic } from '../../lib/haptics'
import type { FanSpeed, Mode, Room, Schedule } from '../../lib/types'
import { FanSlider } from '../control/FanSlider'
import { ModeGrid } from '../control/ModeGrid'

const HOURS = Array.from({ length: 24 }, (_, i) => i)
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5)
const DAY_LETTER = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
type Days = Schedule['days']

interface Props {
  open: boolean
  /** horario a editar; si es null se crea uno nuevo */
  editing: Schedule | null
  rooms: Room[]
  defaultRoomId: string
  onClose: () => void
  onSave: (s: Schedule) => void
  onDelete: (id: string) => void
}

/** Crear o editar un horario, con la estética de las hojas de iOS (barra Cancelar · Título · Guardar y grupos). */
export function ScheduleSheet({ open, editing, ...rest }: Props) {
  return (
    <Sheet open={open} onClose={rest.onClose} title={editing ? 'Editar horario' : 'Nuevo horario'} bare>
      {open && <Form key={editing?.id ?? 'new'} editing={editing} {...rest} />}
    </Sheet>
  )
}

function Form({ editing, rooms, defaultRoomId, onSave, onDelete, onClose }: Omit<Props, 'open'>) {
  const room = rooms.find((r) => r.id === defaultRoomId)
  const [h0 = 22, m0 = 0] = (editing?.time ?? '22:00').split(':').map(Number)
  const [hour, setHour] = useState(h0)
  const [minute, setMinute] = useState(Math.min(55, Math.round(m0 / 5) * 5))
  const [action, setAction] = useState<'on' | 'off'>(editing?.action ?? 'on')
  const [mode, setMode] = useState<Mode>(editing?.mode ?? room?.mode ?? 'cool')
  const [temp, setTemp] = useState(editing?.temp ?? room?.target ?? 24)
  const [fan, setFan] = useState<FanSpeed>(editing?.fan ?? 0)
  const [roomId, setRoomId] = useState(editing?.roomId ?? defaultRoomId)
  const [days, setDays] = useState<Days>(editing?.days ?? [true, true, true, true, true, false, false])
  const [label, setLabel] = useState(editing?.label ?? '')
  const tone = MODE_TONE[mode]
  const canSave = days.some(Boolean)

  const save = () => {
    if (!canSave) return
    haptic(15)
    onSave({
      id: editing?.id ?? uid(),
      roomId,
      time: `${pad(hour)}:${pad(minute)}`,
      action,
      mode,
      temp,
      fan,
      days,
      enabled: editing?.enabled ?? true,
      label: label.trim() || undefined,
    })
  }

  return (
    <div className="pb-1">
      <SheetBar title={editing ? 'Editar horario' : 'Nuevo horario'} onCancel={onClose} action="Guardar" onAction={save} actionDisabled={!canSave} />

      <div className="space-y-5">
        {/* hora */}
        <div className="relative flex items-center justify-center gap-1 rounded-[22px] bg-card px-4">
          <div aria-hidden className="pointer-events-none absolute inset-x-3 top-1/2 h-[46px] -translate-y-1/2 rounded-[14px] bg-soft" />
          <div className="w-30">
            <Wheel values={HOURS} value={hour} onChange={setHour} label="Hora" />
          </div>
          <span className="display relative z-10 -mt-1 text-[34px] font-semibold text-mute">:</span>
          <div className="w-30">
            <Wheel values={MINUTES} value={minute} onChange={setMinute} label="Minutos" />
          </div>
        </div>

        {/* qué hace */}
        <Group>
          <Row label="Acción">
            <Segmented
              size="sm"
              className="w-[190px]"
              value={action}
              onChange={setAction}
              options={[
                { value: 'on', label: 'Encender' },
                { value: 'off', label: 'Apagar' },
              ]}
            />
          </Row>
          <AnimatePresence initial={false}>
            {action === 'on' && (
              <motion.div key="on" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <Row label="Modo" value={MODE_LABEL[mode]} valueColor={tone.text} stacked>
                  <ModeGrid
                    value={mode}
                    onChange={(m) => {
                      haptic()
                      setMode(m)
                    }}
                  />
                </Row>
                <Row label="Temperatura" value={`${temp}°`} valueColor={tone.to} stacked>
                  <TempRuler value={temp} onChange={setTemp} color={tone.to} fade="var(--color-card)" />
                </Row>
                <Row label="Ventilador" stacked>
                  <FanSlider value={fan} onChange={setFan} onCommit={() => {}} color={tone.to} />
                </Row>
              </motion.div>
            )}
          </AnimatePresence>
        </Group>

        {/* repetir */}
        <Group caption="Repetir">
          <Row label={daysLabel(days)} stacked>
            <div className="flex justify-between">
              {DAY_LETTER.map((d, i) => {
                const on = days[i]
                return (
                  <motion.button
                    key={i}
                    type="button"
                    aria-label={DAY_NAMES[i]}
                    aria-pressed={on}
                    whileTap={{ scale: 0.85 }}
                    onClick={() => {
                      haptic(4)
                      setDays((ds) => ds.map((v, j) => (j === i ? !v : v)) as Days)
                    }}
                    className={cn('grid size-[40px] place-items-center rounded-full text-[14px] font-semibold transition-colors duration-200', on ? 'text-white' : 'bg-soft text-mute')}
                    style={on ? { background: 'linear-gradient(160deg, #60A5FA, #2563EB)', boxShadow: '0 4px 10px -4px rgba(37,99,235,.6), inset 0 1px 0 rgba(255,255,255,.35)' } : undefined}
                  >
                    {d}
                  </motion.button>
                )
              })}
            </div>
            <div className="mt-3 flex gap-2">
              {(
                [
                  ['Lun a vie', [true, true, true, true, true, false, false]],
                  ['Finde', [false, false, false, false, false, true, true]],
                  ['Todos', [true, true, true, true, true, true, true]],
                ] as [string, Days][]
              ).map(([t, d]) => {
                const same = d.every((v, i) => v === days[i])
                return (
                  <button key={t} type="button" onClick={() => setDays([...d] as Days)} className={cn('rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition-colors', same ? 'bg-[#E0EDFF] text-[#1D4ED8]' : 'bg-soft text-ink/70')}>
                    {t}
                  </button>
                )
              })}
            </div>
          </Row>
        </Group>

        {/* detalles */}
        <Group>
          {rooms.length > 1 && (
            <Row label="Ambiente">
              <Segmented size="sm" className="w-[190px]" value={roomId} onChange={setRoomId} options={rooms.map((r) => ({ value: r.id, label: r.name }))} />
            </Row>
          )}
          <Row label="Etiqueta">
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              maxLength={40}
              placeholder="Horario"
              className="w-[190px] bg-transparent text-right text-[16px] text-mute outline-none placeholder:text-mute/50 focus:text-ink"
            />
          </Row>
        </Group>

        {editing && (
          <Group>
            <ActionRow
              danger
              onClick={() => {
                haptic(12)
                onDelete(editing.id)
              }}
            >
              Eliminar horario
            </ActionRow>
          </Group>
        )}
      </div>
    </div>
  )
}
