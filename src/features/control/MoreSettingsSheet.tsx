import { Group, Row, SheetBar } from '../../components/ui/IosForm'
import { Segmented } from '../../components/ui/Segmented'
import { Sheet } from '../../components/ui/Sheet'
import { Toggle } from '../../components/ui/Toggle'
import { useToast } from '../../components/ui/Toast'
import { useNow } from '../../hooks/useNow'
import { FAN_LABEL, MODE_TONE, TIMER_OPTIONS } from '../../lib/constants'
import { duration } from '../../lib/format'
import { haptic } from '../../lib/haptics'
import type { FanSpeed } from '../../lib/types'
import { useStore } from '../../store/AppStore'
import { FanSlider } from './FanSlider'
import { Scenes } from './Scenes'

/** Ajustes secundarios de Control, con el mismo formato que la hoja de horarios. */
export function MoreSettingsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { room, dispatch } = useStore()
  const toast = useToast()
  const now = useNow(1000)
  const tone = MODE_TONE[room.mode]
  const left = room.offAt ? room.offAt - now.getTime() : 0
  const timerValue = room.offAt ? (TIMER_OPTIONS.find((m) => m && Math.abs(left - m * 60000) < 60000) ?? -1) : 0

  return (
    <Sheet open={open} onClose={onClose} title="Más ajustes" bare>
      <SheetBar title="Más ajustes" action="Listo" onAction={onClose} />
      <div className="space-y-5 pb-1">
        <Group>
          <Row label="Ventilador" value={FAN_LABEL[room.fan]} valueColor={tone.to} stacked>
            <FanSlider
              value={room.fan}
              color={tone.to}
              onChange={(fan: FanSpeed) => dispatch({ type: 'room/patch', patch: { fan } })}
              onCommit={() => toast('Ventilador ajustado')}
            />
          </Row>
          <Row label="Aleta">
            <Segmented
              size="sm"
              className="w-[170px]"
              value={room.swing ? 'swing' : 'fixed'}
              onChange={(v) => {
                dispatch({ type: 'room/patch', patch: { swing: v === 'swing' } })
                toast(v === 'swing' ? 'Aleta oscilando' : 'Aleta fija')
              }}
              options={[
                { value: 'swing', label: 'Oscilar' },
                { value: 'fixed', label: 'Fija' },
              ]}
            />
          </Row>
        </Group>

        {(room.mode === 'cool' || room.mode === 'heat') && (
          <Group caption="Termostato" footer={room.smart ? 'El ESP32 corta el compresor medio grado antes del objetivo y lo vuelve a prender cuando la pieza se aleja. Ahorra energía y mantiene la temperatura más pareja.' : 'Usa el sensor del ESP32 para mantener la temperatura exacta y gastar menos.'}>
            <Row label="Termostato inteligente">
              <Toggle
                tone="blue"
                checked={Boolean(room.smart)}
                label="Termostato inteligente"
                onChange={() => {
                  dispatch({ type: 'room/patch', patch: { smart: !room.smart } })
                  toast(room.smart ? 'Termostato desactivado' : 'Termostato inteligente activado')
                }}
              />
            </Row>
            {room.smart && room.on && (
              <Row label="Compresor">
                <span className={`text-[15px] font-semibold ${room.compressor === false ? 'text-[#15803D]' : 'text-ice'}`}>{room.compressor === false ? 'En pausa' : 'Funcionando'}</span>
              </Row>
            )}
          </Group>
        )}

        <Group caption="Temporizador" footer={room.offAt ? `Se apaga en ${duration(left)}.` : 'El aire se apaga solo cuando termina el tiempo.'}>
          <Row label="Apagar en" stacked>
            <Segmented<number>
              size="sm"
              value={timerValue}
              options={TIMER_OPTIONS.map((m) => ({ value: m, label: m === 0 ? 'No' : m < 60 ? `${m} min` : `${m / 60} h` }))}
              onChange={(m) => {
                dispatch({ type: 'room/timer', minutes: m })
                toast(m ? 'Temporizador activado' : 'Temporizador quitado')
              }}
            />
          </Row>
        </Group>

        <Group caption="Escenas">
          <div className="px-4 py-3.5">
            <Scenes
              onApply={(s) => {
                haptic(12)
                dispatch({ type: 'room/scene', scene: s })
                toast(`Escena ${s.name.toLowerCase()} aplicada`)
                onClose()
              }}
            />
          </div>
        </Group>
      </div>
    </Sheet>
  )
}
