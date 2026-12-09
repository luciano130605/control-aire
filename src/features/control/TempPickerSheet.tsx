import { useState } from 'react'
import { RollingDigits } from '../../components/ui/RollingDigits'
import { Group, SheetBar } from '../../components/ui/IosForm'
import { Sheet } from '../../components/ui/Sheet'
import { TempRuler } from '../../components/ui/TempRuler'
import { cn } from '../../lib/cn'
import { MODE_TONE } from '../../lib/constants'
import { haptic } from '../../lib/haptics'
import type { Mode } from '../../lib/types'

export const TEMP_PRESETS = [18, 20, 22, 24, 26]

interface Props {
  open: boolean
  value: number
  mode: Mode
  onClose: () => void
  onPick: (t: number) => void
}

/** Elegir la temperatura objetivo directo: regla deslizable + atajos. */
export function TempPickerSheet({ open, value, mode, onClose, onPick }: Props) {
  return (
    <Sheet open={open} onClose={onClose} title="Temperatura objetivo" bare>
      {open && <Picker initial={value} mode={mode} onPick={onPick} onCancel={onClose} />}
    </Sheet>
  )
}

function Picker({ initial, mode, onPick, onCancel }: { initial: number; mode: Mode; onPick: (t: number) => void; onCancel: () => void }) {
  const [value, setValue] = useState(initial)
  const tone = MODE_TONE[mode]

  return (
    <>
      <SheetBar
        title="Temperatura"
        onCancel={onCancel}
        action="Listo"
        onAction={() => {
          haptic(15)
          onPick(value)
        }}
      />
      <div className="space-y-5 pb-1">
        <Group footer="Deslizá la regla o tocá un número.">
          <div className="pt-4 pb-3 text-center">
            <div className="display inline-flex items-start text-[72px] leading-none font-semibold" style={{ color: tone.to }}>
              <RollingDigits value={value} />
              <span className="mt-1.5 text-[28px]">°</span>
            </div>
          </div>
          <div className="px-4 pb-4">
            <TempRuler value={value} onChange={setValue} color={tone.to} fade="var(--color-card)" />
          </div>
        </Group>
        <Group caption="Atajos">
          <div className="p-3">
            <TempPresets value={value} onPick={setValue} color={tone.to} />
          </div>
        </Group>
      </div>
    </>
  )
}

/** Atajos de temperatura (18°, 20°, …). */
export function TempPresets({ value, onPick, color }: { value: number; onPick: (t: number) => void; color: string }) {
  return (
    <div className="flex justify-between gap-2">
      {TEMP_PRESETS.map((t) => (
        <button
          key={t}
          type="button"
          onClick={() => {
            haptic(5)
            onPick(t)
          }}
          className={cn('flex-1 rounded-[14px] border py-2.5 text-[14px] font-semibold transition-colors', t === value ? 'border-transparent text-white' : 'border-transparent bg-soft text-ink/80')}
          style={t === value ? { background: color } : undefined}
        >
          {t}°
        </button>
      ))}
    </div>
  )
}
