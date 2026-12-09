import { motion } from 'motion/react'
import { useId } from 'react'
import { cn } from '../../lib/cn'
import { haptic } from '../../lib/haptics'

interface Props<T extends string | number> {
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
  className?: string
  size?: 'md' | 'sm'
}

/** Control segmentado con indicador que se desliza (layoutId). */
export function Segmented<T extends string | number>({ value, options, onChange, className, size = 'md' }: Props<T>) {
  const id = useId()
  return (
    <div role="tablist" className={cn('flex rounded-2xl bg-track p-1', className)}>
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={String(o.value)}
            role="tab"
            aria-selected={active}
            onClick={() => {
              if (active) return
              haptic(5)
              onChange(o.value)
            }}
            className={cn(
              'relative flex-1 rounded-xl font-semibold transition-colors duration-200',
              size === 'md' ? 'py-2.5 text-[13.5px]' : 'py-2 text-[12.5px]',
              active ? 'text-ink' : 'text-mute',
            )}
          >
            {active && (
              <motion.span
                layoutId={`seg-${id}`}
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                className="glass-lens absolute inset-0 rounded-xl"
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}
