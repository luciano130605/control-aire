import { motion, type HTMLMotionProps } from 'motion/react'
import { cn } from '../../lib/cn'

/** Botón principal con brillo que lo recorre (estilo CTA). */
export function ShimmerButton({ className, children, ...rest }: HTMLMotionProps<'button'>) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className={cn(
        'group relative isolate flex h-[60px] w-full items-center justify-center gap-2.5 overflow-hidden rounded-[22px] text-[16px] font-semibold text-white',
        'shadow-[inset_0_1px_0_rgba(255,255,255,.18),0_14px_30px_-14px_rgba(0,0,0,.55)]',
        className,
      )}
      {...rest}
    >
      <span aria-hidden className="shimmer pointer-events-none absolute inset-0 -z-10" />
      {children as React.ReactNode}
    </motion.button>
  )
}
