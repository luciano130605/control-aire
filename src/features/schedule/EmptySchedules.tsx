import { motion } from 'motion/react'
import { IcoPlus } from '../../components/icons/Icons'
import { ShimmerButton } from '../../components/ui/ShimmerButton'

/** Estado vacío: dibujo + llamado a crear el primer horario. */
export function EmptySchedules({ onCreate }: { onCreate: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center px-4 pt-6 pb-2 text-center">
      <svg width="190" height="150" viewBox="0 0 190 150" fill="none" aria-hidden>
        <defs>
          <linearGradient id="emp-cal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FF9F7A" />
            <stop offset="1" stopColor="#F43F5E" />
          </linearGradient>
          <linearGradient id="emp-snow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8BE0FF" />
            <stop offset="1" stopColor="#2F6BFF" />
          </linearGradient>
        </defs>
        <ellipse cx="95" cy="138" rx="62" ry="7" fill="#000" opacity=".06" />
        {/* calendario */}
        <g className="empty-cal">
          <rect x="38" y="26" width="114" height="104" rx="22" fill="#fff" stroke="#E7E2DA" strokeWidth="2" />
          <path d="M38 48a22 22 0 0 1 22-22h70a22 22 0 0 1 22 22v8H38v-8Z" fill="url(#emp-cal)" />
          <path d="M68 16v18M122 16v18" stroke="#9F1239" strokeOpacity=".45" strokeWidth="6" strokeLinecap="round" />
          {[0, 1, 2, 3].map((c) =>
            [0, 1, 2].map((r) => <rect key={`${c}-${r}`} x={54 + c * 22} y={68 + r * 19} width="14" height="12" rx="4" fill={c === 1 && r === 1 ? 'url(#emp-cal)' : '#F2EEE8'} />),
          )}
        </g>
        {/* copo flotando */}
        <g className="empty-snow">
          <circle cx="150" cy="34" r="22" fill="#fff" stroke="#E7E2DA" strokeWidth="2" />
          {[0, 60, 120].map((a) => (
            <path key={a} d="M150 21v26" stroke="url(#emp-snow)" strokeWidth="3.4" strokeLinecap="round" transform={`rotate(${a} 150 34)`} />
          ))}
        </g>
      </svg>
      <h2 className="mt-4 text-[20px] font-bold tracking-[-0.4px]">Todavía no hay horarios</h2>
      <p className="mt-1.5 max-w-[260px] text-[13.5px] leading-snug text-mute">Programá cuándo se prende y se apaga el aire, y olvidate del control.</p>
      <ShimmerButton className="mt-5 h-[52px] w-auto rounded-[18px] px-6 text-[15px]" onClick={onCreate}>
        <IcoPlus size={18} color="#fff" /> Crear tu primer horario
      </ShimmerButton>
    </motion.div>
  )
}
