import { motion } from 'motion/react'
import { useRef, type PointerEvent } from 'react'
import { cn } from '../../lib/cn'
import { FAN_LABEL } from '../../lib/constants'
import { haptic } from '../../lib/haptics'
import type { FanSpeed } from '../../lib/types'

const STOPS: FanSpeed[] = [0, 1, 2, 3]

/** Deslizador de 4 posiciones: se arrastra o se toca una posición. */
export function FanSlider({ value, onChange, onCommit, color }: { value: FanSpeed; onChange: (v: FanSpeed) => void; onCommit: () => void; color: string }) {
  const track = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const startValue = useRef(value)

  const pick = (e: PointerEvent) => {
    const r = track.current!.getBoundingClientRect()
    const i = Math.min(3, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * 4))) as FanSpeed
    if (i !== value) {
      haptic(5)
      onChange(i)
    }
  }

  return (
    <div
      ref={track}
      role="slider"
      tabIndex={0}
      aria-label="Velocidad del ventilador"
      aria-valuemin={0}
      aria-valuemax={3}
      aria-valuenow={value}
      aria-valuetext={FAN_LABEL[value]}
      data-no-swipe
      className="relative flex h-[52px] touch-none rounded-[18px] bg-track p-1 select-none"
      onPointerDown={(e) => {
        dragging.current = true
        startValue.current = value
        e.currentTarget.setPointerCapture(e.pointerId)
        pick(e)
      }}
      onPointerMove={(e) => dragging.current && pick(e)}
      onPointerUp={() => {
        dragging.current = false
        onCommit()
      }}
      onPointerCancel={() => (dragging.current = false)}
      onKeyDown={(e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
        if (!d) return
        const next = Math.min(3, Math.max(0, value + d)) as FanSpeed
        if (next !== value) {
          onChange(next)
          onCommit()
        }
      }}
    >
      <motion.div
        className="absolute top-1 bottom-1 w-[calc((100%-8px)/4)] rounded-[14px] bg-raised shadow-[0_1px_3px_rgba(0,0,0,.1),0_6px_14px_-8px_rgba(0,0,0,.25)]"
        animate={{ left: `calc(4px + ${value} * (100% - 8px) / 4)` }}
        transition={{ type: 'spring', stiffness: 520, damping: 36 }}
      />
      {STOPS.map((s) => (
        <div key={s} className={cn('relative flex flex-1 flex-col items-center justify-center gap-1 text-[12px] font-semibold transition-colors', s === value ? 'text-ink' : 'text-mute')}>
          <span className="flex h-3 items-end gap-[2px]">
            {s === 0 ? (
              <span className="text-[10px] leading-none font-bold" style={{ color: s === value ? color : undefined }}>A</span>
            ) : (
              [1, 2, 3].map((b) => (
                <span key={b} className="w-[3px] rounded-full transition-colors" style={{ height: 4 + b * 3, background: b <= s ? (s === value ? color : 'currentColor') : 'var(--color-ring)' }} />
              ))
            )}
          </span>
          {FAN_LABEL[s]}
        </div>
      ))}
    </div>
  )
}
