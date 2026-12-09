import { motion } from 'motion/react'
import { useId } from 'react'
import { ModeIcon } from '../../components/icons/ThemedIcons'
import { cn } from '../../lib/cn'
import { MODE_LABEL, MODE_TONE } from '../../lib/constants'
import { modeText } from '../../lib/theme'
import type { Mode } from '../../lib/types'

const MODES: Mode[] = ['cool', 'heat', 'dry', 'fan']

/** Selector de modo: segmentado con una "lente" de vidrio que se desliza al elegido. */
export function ModeGrid({ value, onChange }: { value: Mode; onChange: (m: Mode) => void }) {
  const id = useId()
  return (
    <div className="grid grid-cols-4 gap-1 rounded-[22px] bg-track p-1.5" role="radiogroup" aria-label="Modo">
      {MODES.map((m) => {
        const active = m === value
        return (
          <motion.button
            key={m}
            type="button"
            role="radio"
            aria-checked={active}
            whileTap={{ scale: 0.93 }}
            onClick={() => onChange(m)}
            className="relative flex flex-col items-center gap-1 rounded-[17px] pt-2.5 pb-2 text-[12px] font-semibold"
          >
            {active && (
              <motion.span
                layoutId={`mode-lens-${id}`}
                className="glass-lens absolute inset-0 rounded-[17px]"
                style={{ background: `linear-gradient(170deg, ${MODE_TONE[m].soft}, #fff 75%)` }}
                transition={{ type: 'spring', stiffness: 480, damping: 36 }}
              />
            )}
            <motion.span
              className={cn('relative transition-[filter,opacity]', !active && 'opacity-70 saturate-[.7]')}
              animate={{ scale: active ? 1.1 : 1, rotate: active && m === 'cool' ? 30 : 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 18 }}
            >
              <ModeIcon mode={m} size={24} />
            </motion.span>
            <span className="relative transition-colors" style={{ color: active ? modeText(m) : 'var(--color-mute)' }}>
              {MODE_LABEL[m]}
            </span>
          </motion.button>
        )
      })}
    </div>
  )
}
