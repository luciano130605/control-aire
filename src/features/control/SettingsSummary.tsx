import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { IcoChevron, IcoTimer } from '../../components/icons/Icons'
import { useNow } from '../../hooks/useNow'
import { FAN_LABEL, MODE_TONE } from '../../lib/constants'
import { duration } from '../../lib/format'
import { haptic } from '../../lib/haptics'
import type { Room } from '../../lib/types'

/** Resumen de los ajustes secundarios; tocar cualquier parte abre la hoja "Más ajustes". */
export function SettingsSummary({ room, onOpen }: { room: Room; onOpen: () => void }) {
  const now = useNow(1000)
  const tone = MODE_TONE[room.mode]
  const left = room.offAt ? room.offAt - now.getTime() : 0
  const open = () => {
    haptic()
    onOpen()
  }

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between">
        <h2 className="text-[15px] font-semibold tracking-[-0.2px]">Ajustes</h2>
        <button type="button" onClick={open} className="flex items-center gap-0.5 text-[13px] font-semibold text-ice">
          Más ajustes <IcoChevron size={14} color="currentColor" />
        </button>
      </div>
      <motion.button
        type="button"
        whileTap={{ scale: 0.98 }}
        onClick={open}
        aria-haspopup="dialog"
        aria-label="Abrir más ajustes"
        className="grid w-full grid-cols-3 overflow-hidden rounded-[24px] border border-line bg-card text-left"
      >
        <Cell label="Ventilador" value={FAN_LABEL[room.fan]}>
          <span className="flex h-[22px] items-end gap-[3px]">
            {[1, 2, 3].map((b) => (
              <motion.span key={b} className="w-[5px] rounded-full" animate={{ height: 6 + b * 5, background: room.fan === 0 || b <= room.fan ? tone.to : 'var(--color-ring)' }} />
            ))}
          </span>
        </Cell>
        <Cell label="Aleta" value={room.swing ? 'Oscilar' : 'Fija'} border>
          <svg width="30" height="22" viewBox="0 0 30 22" aria-hidden>
            <rect x="2" y="1" width="26" height="6" rx="3" fill="var(--color-ring)" />
            <g className={room.swing ? 'louver-swing' : undefined} style={{ transformBox: 'view-box', transformOrigin: '15px 7px', transition: 'transform .3s' }}>
              {[8, 15, 22].map((x) => (
                <path key={x} d={`M${x} 10v9`} stroke={tone.to} strokeWidth="2.2" strokeLinecap="round" opacity={x === 15 ? 1 : 0.55} />
              ))}
            </g>
          </svg>
        </Cell>
        <Cell label="Apagar en" value={room.offAt ? duration(left) : 'No'} border>
          <IcoTimer size={22} />
        </Cell>
      </motion.button>
    </div>
  )
}

function Cell({ label, value, border, children }: { label: string; value: string; border?: boolean; children: ReactNode }) {
  return (
    <span className={`flex flex-col gap-2 p-3.5 ${border ? 'border-l border-line' : ''}`}>
      <span className="text-[11.5px] font-medium text-mute">{label}</span>
      {children}
      <span className="truncate text-[15px] font-bold tracking-[-0.2px] tabular-nums">{value}</span>
    </span>
  )
}
