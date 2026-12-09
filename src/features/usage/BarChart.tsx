import { AnimatePresence, motion } from 'motion/react'
import { cn } from '../../lib/cn'
import { fmt1 } from '../../lib/format'
import { haptic } from '../../lib/haptics'
import type { Series } from './data'

interface Props {
  series: Series
  selected: number
  onSelect: (i: number) => void
  color: string
}

/** Barras HTML (escalan a cualquier ancho) con crecimiento escalonado. */
export function BarChart({ series, selected, onSelect, color }: Props) {
  const max = Math.max(...series.hours, 1)
  return (
    <div className="mt-4" data-no-swipe>
      <div className="flex h-[150px] items-end gap-2">
        {series.hours.map((h, i) => {
          const active = i === selected
          return (
            <button
              key={`${series.unit}-${i}`}
              aria-label={`${series.names[i]}: ${fmt1(h)} horas`}
              onClick={() => {
                haptic(4)
                onSelect(i)
              }}
              className="relative flex h-full flex-1 flex-col items-center justify-end"
            >
              <AnimatePresence>
                {active && (
                  <motion.span
                    initial={{ opacity: 0, y: 6, scale: 0.8 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="glass mb-1.5 rounded-full px-2 py-0.5 text-[10.5px] font-bold whitespace-nowrap text-ink tabular-nums"
                  >
                    {fmt1(h)} h
                  </motion.span>
                )}
              </AnimatePresence>
              <motion.span
                className="w-full max-w-[30px] rounded-[9px]"
                initial={{ height: 0 }}
                animate={{ height: `${Math.max(5, (h / max) * (active ? 78 : 82))}%`, background: active ? color : 'var(--color-ring)' }}
                transition={{ type: 'spring', stiffness: 220, damping: 24, delay: i * 0.04 }}
              />
            </button>
          )
        })}
      </div>
      <div className="mt-2 flex gap-2">
        {series.labels.map((l, i) => (
          <span key={i} className={cn('flex-1 text-center text-[11px] font-semibold', i === selected ? 'text-ink' : 'text-[#A3A5AB]')}>
            {l}
          </span>
        ))}
      </div>
    </div>
  )
}
