import { useEffect, useLayoutEffect, useRef } from 'react'
import { cn } from '../../lib/cn'
import { TEMP_MAX, TEMP_MIN } from '../../lib/constants'
import { haptic } from '../../lib/haptics'

const ITEM = 56 // ancho de cada valor (px)
const VALUES = Array.from({ length: TEMP_MAX - TEMP_MIN + 1 }, (_, i) => TEMP_MIN + i)

interface Props {
  value: number
  onChange: (t: number) => void
  color: string
  /** fondo detrás de la regla, para el desvanecido de los costados */
  fade?: string
}

/** Regla horizontal de temperatura: se desliza y frena justo en un número. */
export function TempRuler({ value, onChange, color, fade = 'var(--color-paper)' }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const current = useRef(value)
  const cb = useRef(onChange)
  cb.current = onChange

  // si el valor cambia desde afuera (atajos), mover la regla
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const target = (value - TEMP_MIN) * ITEM
    if (Math.abs(el.scrollLeft - target) > ITEM / 2) el.scrollTo({ left: target, behavior: current.current === value ? 'auto' : 'smooth' })
    current.current = value
  }, [value])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.scrollLeft = (current.current - TEMP_MIN) * ITEM
    const onScroll = () => {
      const v = Math.min(TEMP_MAX, Math.max(TEMP_MIN, TEMP_MIN + Math.round(el.scrollLeft / ITEM)))
      if (v !== current.current) {
        current.current = v
        haptic(4)
        cb.current(v)
      }
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  const go = (t: number) => ref.current?.scrollTo({ left: (t - TEMP_MIN) * ITEM, behavior: 'smooth' })

  return (
    <div className="relative -mx-5" data-no-swipe>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16" style={{ background: `linear-gradient(to right, ${fade}, transparent)` }} />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16" style={{ background: `linear-gradient(to left, ${fade}, transparent)` }} />
      <div aria-hidden className="pointer-events-none absolute top-0 left-1/2 z-10 h-[46px] w-[3px] -translate-x-1/2 rounded-full" style={{ background: color }} />
      <div
        ref={ref}
        role="slider"
        tabIndex={0}
        aria-label="Temperatura"
        aria-valuemin={TEMP_MIN}
        aria-valuemax={TEMP_MAX}
        aria-valuenow={value}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(Math.min(TEMP_MAX, value + 1))
          if (e.key === 'ArrowLeft') go(Math.max(TEMP_MIN, value - 1))
        }}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto py-1"
        style={{ paddingInline: `calc(50% - ${ITEM / 2}px)` }}
      >
        {VALUES.map((t) => {
          const active = t === value
          return (
            <button key={t} type="button" tabIndex={-1} onClick={() => go(t)} aria-label={`${t} grados`} className="flex shrink-0 snap-center flex-col items-center gap-2" style={{ width: ITEM }}>
              <span className="relative block h-10 w-full">
                <span className="absolute bottom-0 left-1/2 w-[2px] -translate-x-1/2 rounded-full bg-[#CFCAC1] transition-opacity" style={{ height: 28, opacity: active ? 0 : 1 }} />
                <span className="absolute right-0 bottom-0 h-4 w-[1.5px] translate-x-1/2 rounded-full bg-[#E1DCD4]" />
              </span>
              <span className={cn('text-[15px] font-semibold tabular-nums transition-colors', active ? 'text-ink' : 'text-mute/70')}>{t}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
