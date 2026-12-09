import { motion } from 'motion/react'
import { cn } from '../../lib/cn'
import { haptic } from '../../lib/haptics'

interface Props {
  checked: boolean
  onChange: () => void
  label: string
  tone?: 'ink' | 'blue'
  className?: string
}

export function Toggle({ checked, onChange, label, tone = 'ink', className }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => {
        haptic()
        onChange()
      }}
      className={cn(
        'relative flex h-[30px] w-[50px] shrink-0 items-center rounded-full p-[3px] transition-colors duration-300',
        checked ? (tone === 'blue' ? 'bg-ice' : 'bg-toggle-on') : 'bg-toggle-off',
        checked ? 'justify-end' : 'justify-start',
        className,
      )}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 700, damping: 35 }}
        className="block size-6 rounded-full bg-white shadow-[0_2px_4px_rgba(0,0,0,.18)]"
      />
    </button>
  )
}
