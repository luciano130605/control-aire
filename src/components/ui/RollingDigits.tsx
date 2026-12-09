import { AnimatePresence, motion } from 'motion/react'
import { useRef } from 'react'

/** Dígitos que ruedan hacia arriba o abajo según si el valor sube o baja. */
export function RollingDigits({ value, className }: { value: number; className?: string }) {
  const prev = useRef(value)
  const dir = value >= prev.current ? 1 : -1
  prev.current = value
  const chars = String(value).split('')

  return (
    <span className={`inline-flex overflow-hidden ${className ?? ''}`}>
      {chars.map((c, i) => (
        <span key={i} className="relative inline-block">
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.span
              key={c + i}
              custom={dir}
              variants={{
                enter: (d: number) => ({ y: d > 0 ? '70%' : '-70%', opacity: 0, filter: 'blur(4px)' }),
                center: { y: 0, opacity: 1, filter: 'blur(0px)' },
                exit: (d: number) => ({ y: d > 0 ? '-70%' : '70%', opacity: 0, filter: 'blur(4px)' }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              className="inline-block"
            >
              {c}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  )
}
