import { motion, type HTMLMotionProps } from 'motion/react'

/** Contenedor que hace aparecer a sus hijos <Item> en cascada. */
export function Stagger({ children, ...rest }: HTMLMotionProps<'div'>) {
  return (
    <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.045, delayChildren: 0.04 } } }} {...rest}>
      {children}
    </motion.div>
  )
}

export function Item({ children, ...rest }: HTMLMotionProps<'div'>) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 14 },
        show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 380, damping: 32 } },
      }}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

export function ScreenHeader({ title, subtitle, action }: { title: string; subtitle?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 pt-3 pb-4">
      <div className="min-w-0">
        <h1 className="text-[28px] leading-tight font-bold tracking-[-0.8px]">{title}</h1>
        {subtitle && <div className="mt-0.5 text-[13px] font-medium text-mute">{subtitle}</div>}
      </div>
      {action}
    </div>
  )
}
