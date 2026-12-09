import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { useEffect } from 'react'

interface Props {
  value: number
  format?: (n: number) => string
  className?: string
}

/** Número que cuenta suavemente hasta su nuevo valor. */
export function AnimatedNumber({ value, format = (n) => String(Math.round(n)), className }: Props) {
  const mv = useMotionValue(0)
  const text = useTransform(mv, format)
  useEffect(() => {
    const c = animate(mv, value, { duration: 0.9, ease: [0.2, 0.8, 0.2, 1] })
    return () => c.stop()
  }, [mv, value])
  return <motion.span className={className}>{text}</motion.span>
}
