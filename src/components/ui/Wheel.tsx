import { useEffect, useRef } from 'react'
import { cn } from '../../lib/cn'
import { haptic } from '../../lib/haptics'

const ROW = 46 // alto de cada fila (px)

interface Props {
  values: number[]
  value: number
  onChange: (v: number) => void
  label: string
  format?: (v: number) => string
}

/** Rueda vertical estilo iOS (scroll con imán). Se usa para la hora. */
export function Wheel({ values, value, onChange, label, format = (v) => String(v).padStart(2, '0') }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const current = useRef(value)
  const cb = useRef(onChange)
  cb.current = onChange

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.scrollTop = Math.max(0, values.indexOf(current.current)) * ROW
    const onScroll = () => {
      const v = values[Math.min(values.length - 1, Math.max(0, Math.round(el.scrollTop / ROW)))]
      if (v !== undefined && v !== current.current) {
        current.current = v
        haptic(3)
        cb.current(v)
      }
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [values])

  const go = (v: number) => ref.current?.scrollTo({ top: values.indexOf(v) * ROW, behavior: 'smooth' })

  return (
    <div
      ref={ref}
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={value}
      onKeyDown={(e) => {
        const i = values.indexOf(value)
        if (e.key === 'ArrowDown') go(values[Math.min(values.length - 1, i + 1)]!)
        if (e.key === 'ArrowUp') go(values[Math.max(0, i - 1)]!)
      }}
      data-no-swipe
      className="no-scrollbar relative z-10 snap-y snap-mandatory overflow-y-auto overscroll-contain"
      style={{ height: ROW * 3, paddingBlock: ROW, maskImage: 'linear-gradient(transparent, #000 30%, #000 70%, transparent)' }}
    >
      {values.map((v) => (
        <button
          key={v}
          type="button"
          tabIndex={-1}
          onClick={() => go(v)}
          className={cn('display flex w-full snap-center items-center justify-center text-[34px] leading-none font-semibold tabular-nums transition-colors', v === value ? 'text-ink' : 'text-mute/45')}
          style={{ height: ROW }}
        >
          {format(v)}
        </button>
      ))}
    </div>
  )
}
