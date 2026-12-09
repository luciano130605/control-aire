import { motion, type HTMLMotionProps } from 'motion/react'
import { cn } from '../../lib/cn'

/** Tarjeta base. Con `interactive` responde al toque con un resorte. */
export function Card({ className, interactive, ...rest }: HTMLMotionProps<'div'> & { interactive?: boolean }) {
  return (
    <motion.div
      whileTap={interactive ? { scale: 0.97 } : undefined}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className={cn('rounded-[22px] border border-line bg-card p-4', interactive && 'cursor-pointer', className)}
      {...rest}
    />
  )
}

export function Press({ className, ...rest }: HTMLMotionProps<'button'>) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 600, damping: 28 }}
      className={cn('select-none', className)}
      {...rest}
    />
  )
}
