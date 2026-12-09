import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

/** Contenedor redondeado para los íconos a color. */
export function IconTile({ children, className, bg = '#F4F1EC' }: { children: ReactNode; className?: string; bg?: string }) {
  return (
    <span className={cn('grid size-11 shrink-0 place-items-center rounded-[14px]', className)} style={{ background: bg }}>
      {children}
    </span>
  )
}
