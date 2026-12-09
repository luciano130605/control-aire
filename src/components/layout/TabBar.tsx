import { motion } from 'motion/react'
import type { ComponentType } from 'react'
import { cn } from '../../lib/cn'
import { haptic } from '../../lib/haptics'
import type { TabId } from '../../lib/types'
import { TabControl, TabDevice, TabSchedule, TabUsage } from '../icons/Icons'

export const TABS: { id: TabId; label: string; Icon: ComponentType<{ active?: boolean; size?: number }> }[] = [
  { id: 'control', label: 'Control', Icon: TabControl },
  { id: 'schedule', label: 'Horarios', Icon: TabSchedule },
  { id: 'usage', label: 'Consumo', Icon: TabUsage },
  { id: 'device', label: 'Equipo', Icon: TabDevice },
]

export function TabBar({ value, onChange }: { value: TabId; onChange: (t: TabId) => void }) {
  return (
    <nav
      aria-label="Secciones"
      className="glass absolute inset-x-3.5 bottom-[calc(10px+var(--sb))] z-30 rounded-[30px]"
    >
      <div className="flex h-[66px] items-stretch px-1.5">
        {TABS.map(({ id, label, Icon }) => {
          const active = id === value
          return (
            <button
              key={id}
              aria-current={active ? 'page' : undefined}
              onClick={() => {
                if (!active) {
                  haptic(5)
                  onChange(id)
                }
              }}
              className={cn('relative flex flex-1 flex-col items-center justify-center gap-0.5 text-[10.5px] font-semibold transition-colors', active ? 'text-ink' : 'text-mute/80')}
            >
              {active && (
                <motion.span
                  layoutId="tab-pill"
                  transition={{ type: 'spring', stiffness: 520, damping: 40 }}
                  className="glass-lens absolute inset-x-1 top-1.5 bottom-1.5 -z-0 rounded-[24px]"
                />
              )}
              <motion.span className="relative" animate={{ y: active ? -1 : 0, scale: active ? 1.08 : 1 }} transition={{ type: 'spring', stiffness: 500, damping: 25 }}>
                <Icon size={23} active={active} />
              </motion.span>
              <span className="relative">{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
