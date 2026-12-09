import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

/** Tarjeta de 3 lecturas con divisores (mismo formato que Control y Horarios). */
export function StatCard({ children, cols = 'grid-cols-3', className }: { children: ReactNode; cols?: string; className?: string }) {
  return <div className={cn('grid overflow-hidden rounded-[24px] border border-line bg-card', cols, className)}>{children}</div>
}

export function StatCell({ label, children, foot, footColor, first }: { label: string; children: ReactNode; foot?: ReactNode; footColor?: string; first?: boolean }) {
  return (
    <div className={cn('flex min-w-0 flex-col justify-between gap-2 p-3.5', !first && 'border-l border-line')}>
      <span className="text-[11.5px] font-medium text-mute">{label}</span>
      {children}
      {foot && (
        <span className="truncate text-[11.5px] font-semibold" style={{ color: footColor }}>
          {foot}
        </span>
      )}
    </div>
  )
}
