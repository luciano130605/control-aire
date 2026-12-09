import { useState } from 'react'
import { useToast } from '../../components/ui/Toast'
import { Group, Row, SheetBar } from '../../components/ui/IosForm'
import { Sheet } from '../../components/ui/Sheet'
import { cn } from '../../lib/cn'
import { fmt1 } from '../../lib/format'
import { haptic } from '../../lib/haptics'
import { useStore } from '../../store/AppStore'

/** Potencia eléctrica aproximada según frigorías (equipos inverter de uso hogareño). */
const POWER_PRESETS = [
  { label: '2250 fg', kw: 0.9 },
  { label: '3000 fg', kw: 1.2 },
  { label: '4500 fg', kw: 1.7 },
  { label: '6000 fg', kw: 2.3 },
]

/** Editar el precio del kWh y la potencia del aire para que el costo sea real. */
export function TariffSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Tarifa" bare>
      {open && <Form onClose={onClose} />}
    </Sheet>
  )
}

function Form({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = useStore()
  const toast = useToast()
  const [price, setPrice] = useState(String(state.tariff.kwhPrice))
  const [kw, setKw] = useState(String(state.tariff.acKw).replace('.', ','))
  const p = Number(price.replace(',', '.'))
  const k = Number(kw.replace(',', '.'))
  const ok = p > 0 && p < 100000 && k > 0 && k < 20

  const save = () => {
    if (!ok) return
    haptic(15)
    dispatch({ type: 'tariff/set', tariff: { kwhPrice: Math.round(p * 100) / 100, acKw: Math.round(k * 100) / 100 } })
    toast('Tarifa guardada')
    onClose()
  }

  return (
    <>
      <SheetBar title="Tarifa" onCancel={onClose} action="Guardar" onAction={save} actionDisabled={!ok} />
      <div className="space-y-5 pb-1">
        <Group caption="Precio" footer="Lo encontrás en tu factura de luz: el total dividido los kWh consumidos. Incluí impuestos para que se parezca a lo que pagás.">
          <Row label="Precio del kWh">
            <span className="flex items-center gap-1 text-[16px]">
              <span className="text-mute">$</span>
              <input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^\d.,]/g, ''))} className="w-[90px] bg-transparent text-right outline-none tabular-nums" aria-label="Precio del kWh en pesos" />
            </span>
          </Row>
        </Group>

        <Group caption="Tu aire" footer="Valores aproximados para equipos inverter. Si sabés la potencia exacta (está en la etiqueta del equipo), escribila.">
          <Row label="Potencia">
            <span className="flex items-center gap-1 text-[16px]">
              <input inputMode="decimal" value={kw} onChange={(e) => setKw(e.target.value.replace(/[^\d.,]/g, ''))} className="w-[70px] bg-transparent text-right outline-none tabular-nums" aria-label="Potencia en kilovatios" />
              <span className="text-mute">kW</span>
            </span>
          </Row>
          <div className="flex flex-wrap gap-2 px-4 pt-1 pb-3.5">
            {POWER_PRESETS.map((o) => {
              const on = Math.abs(k - o.kw) < 0.01
              return (
                <button
                  key={o.label}
                  type="button"
                  onClick={() => setKw(fmt1(o.kw))}
                  className={cn('rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors', on ? 'text-white' : 'bg-soft text-ink/75')}
                  style={on ? { background: 'linear-gradient(160deg, #60A5FA, #2563EB)' } : undefined}
                >
                  {o.label} · {fmt1(o.kw)} kW
                </button>
              )
            })}
          </div>
        </Group>

        <Group caption="Así queda">
          <Row label="Una hora de aire">
            <span className="text-[15px] font-semibold tabular-nums">{ok ? `$${Math.round(p * k).toLocaleString('es-AR')}` : '—'}</span>
          </Row>
        </Group>
      </div>
    </>
  )
}
