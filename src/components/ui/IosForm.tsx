/**
 * Piezas para hojas estilo iOS: barra (Cancelar · Título · Acción), grupos y filas.
 * Las usan todas las hojas de la app para que se vean iguales.
 */
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

interface BarProps {
  title: string
  onCancel?: () => void
  cancelLabel?: string
  action?: string
  onAction?: () => void
  actionDisabled?: boolean
}

export function SheetBar({ title, onCancel, cancelLabel = 'Cancelar', action, onAction, actionDisabled }: BarProps) {
  return (
    <div className="-mt-1 mb-3 grid grid-cols-[1fr_auto_1fr] items-center">
      {onCancel ? (
        <button type="button" onClick={onCancel} className="justify-self-start py-1 text-[16px] text-ice">
          {cancelLabel}
        </button>
      ) : (
        <span />
      )}
      <h3 className="text-[16.5px] font-semibold">{title}</h3>
      {action ? (
        <button type="button" onClick={onAction} disabled={actionDisabled} className="justify-self-end py-1 text-[16px] font-semibold text-ice disabled:opacity-35">
          {action}
        </button>
      ) : (
        <span />
      )}
    </div>
  )
}

/** Grupo de filas con esquinas redondeadas, como las listas agrupadas de iOS. */
export function Group({ caption, footer, children, className }: { caption?: ReactNode; footer?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section>
      {caption && <h4 className="mb-1.5 px-4 text-[13px] font-medium text-mute">{caption}</h4>}
      <div className={cn('overflow-hidden rounded-[20px] bg-card', className)}>{children}</div>
      {footer && <p className="mt-1.5 px-4 text-[12px] leading-snug text-mute">{footer}</p>}
    </section>
  )
}

/** Fila: etiqueta a la izquierda y control a la derecha (o abajo, con `stacked`). */
export function Row({ label, value, valueColor, stacked, children }: { label: ReactNode; value?: string; valueColor?: string; stacked?: boolean; children?: ReactNode }) {
  return (
    <div className={cn('relative px-4 py-3 after:absolute after:right-0 after:bottom-0 after:left-4 after:h-px after:bg-line last:after:hidden', !stacked && 'flex min-h-[52px] items-center justify-between gap-3')}>
      <div className={cn('flex items-center justify-between gap-2', stacked && children && 'mb-2.5')}>
        <span className="text-[15.5px]">{label}</span>
        {value && (
          <span className="text-[15.5px] font-semibold tabular-nums" style={{ color: valueColor }}>
            {value}
          </span>
        )}
      </div>
      {children}
    </div>
  )
}

/** Fila-botón de una sola acción (p. ej. "Eliminar"). */
export function ActionRow({ children, danger, onClick }: { children: ReactNode; danger?: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={cn('relative w-full py-3.5 text-[16px] font-medium after:absolute after:right-0 after:bottom-0 after:left-4 after:h-px after:bg-line last:after:hidden', danger ? 'text-[#E11D48]' : 'text-ice')}>
      {children}
    </button>
  )
}
