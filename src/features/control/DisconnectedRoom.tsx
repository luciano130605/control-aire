import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { IcoCheck } from '../../components/icons/Icons'
import { ShimmerButton } from '../../components/ui/ShimmerButton'
import { haptic } from '../../lib/haptics'
import type { Room } from '../../lib/types'

type Phase = 'idle' | 'searching' | 'found'

const STEPS = [
  ['Enchufá el ESP32', 'Con un cargador de celular común (5 V) cerca del aire.'],
  ['Apuntá el LED infrarrojo', 'Que "vea" el split, igual que el control remoto.'],
  ['Buscalo desde acá', 'Tu celu y el ESP32 tienen que estar en el mismo Wi-Fi.'],
] as const

/** Ambiente sin ESP32 vinculado: dibujo + pasos + búsqueda (simulada). */
export function DisconnectedRoom({ room, onConnected, onRemove }: { room: Room; onConnected: () => void; onRemove: () => void }) {
  const [phase, setPhase] = useState<Phase>('idle')
  // la pantalla se re-renderiza seguido (reloj): guardamos el callback para no reiniciar los temporizadores
  const connected = useRef(onConnected)
  connected.current = onConnected

  useEffect(() => {
    if (phase === 'searching') {
      const t = window.setTimeout(() => {
        haptic(25)
        setPhase('found')
      }, 2800)
      return () => window.clearTimeout(t)
    }
    if (phase === 'found') {
      const t = window.setTimeout(() => connected.current(), 1300)
      return () => window.clearTimeout(t)
    }
  }, [phase])

  return (
    <div className="pt-4">
      <Illustration searching={phase === 'searching'} found={phase === 'found'} />

      <div className="mt-2 text-center">
        <h2 className="text-[22px] font-bold tracking-[-0.5px]">{room.name} todavía no está conectado</h2>
        <p className="mx-auto mt-1.5 max-w-[290px] text-[13.5px] leading-snug text-mute">
          Falta vincular un ESP32 con emisor infrarrojo para controlar el {room.brand.toLowerCase()} desde acá.
        </p>
      </div>

      <ol className="mt-5 overflow-hidden rounded-[24px] border border-line bg-card">
        {STEPS.map(([t, d], i) => (
          <motion.li
            key={t}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 + i * 0.08 }}
            className="flex gap-3.5 border-b border-line p-3.5 last:border-0"
          >
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#E0EDFF] text-[13px] font-bold text-[#1D4ED8]">{i + 1}</span>
            <span>
              <span className="block text-[14px] font-semibold">{t}</span>
              <span className="block text-[12.5px] leading-snug text-mute">{d}</span>
            </span>
          </motion.li>
        ))}
      </ol>

      <div className="mt-4 space-y-2">
        <AnimatePresence mode="wait" initial={false}>
          {phase === 'idle' && (
            <motion.div key="idle" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
              <ShimmerButton
                style={{ ['--cta' as string]: 'linear-gradient(135deg, #7DD3FC, #2563EB)' }}
                onClick={() => {
                  haptic()
                  setPhase('searching')
                }}
              >
                Buscar ESP32
              </ShimmerButton>
            </motion.div>
          )}
          {phase === 'searching' && (
            <motion.div key="search" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="glass flex h-[60px] items-center justify-center gap-2.5 rounded-[22px] text-[15px] font-semibold text-[#1D4ED8]">
              <motion.span className="size-2 rounded-full bg-ice" animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 0.9, repeat: Infinity }} />
              Buscando en tu Wi-Fi…
            </motion.div>
          )}
          {phase === 'found' && (
            <motion.div key="found" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex h-[60px] items-center justify-center gap-2 rounded-[22px] bg-[#DCFCE7] text-[15px] font-semibold text-[#15803D]">
              <IcoCheck size={18} color="#15803D" /> Encontrado: frio-{room.name.toLowerCase().replace(/\s+/g, '-')}
            </motion.div>
          )}
        </AnimatePresence>
        {phase === 'idle' && (
          <button type="button" onClick={onRemove} className="w-full py-2 text-[13px] font-semibold text-[#E11D48]">
            Quitar este aire
          </button>
        )}
      </div>
    </div>
  )
}

/** Split apagado con el cable desenchufado colgando y el Wi-Fi tachado (o buscando). */
function Illustration({ searching, found }: { searching: boolean; found: boolean }) {
  return (
    <div className="relative mx-auto h-[190px] w-[280px]" aria-hidden>
      {/* halo */}
      <motion.div
        className="absolute inset-x-6 top-4 bottom-2 rounded-full"
        style={{ background: `radial-gradient(circle, ${found ? '#BBF7D0' : searching ? '#BFDBFE' : '#E7E3DC'} 0%, transparent 65%)` }}
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <svg viewBox="0 0 280 190" className="relative h-full w-full overflow-visible">
        <defs>
          <linearGradient id="dc-unit" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#ECE8E1" />
          </linearGradient>
        </defs>
        {/* split */}
        <ellipse cx="140" cy="78" rx="112" ry="6" fill="#000" opacity=".06" />
        <rect x="28" y="26" width="224" height="50" rx="15" fill="url(#dc-unit)" stroke="#E2DDD5" />
        <path d="M42 35h110" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        <rect x="44" y="62" width="192" height="7" rx="3.5" fill="#DCD7CF" />
        <rect x="196" y="37" width="36" height="16" rx="5" fill="#1B1D22" />
        <text x="214" y="49" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={found ? '#34D399' : '#4B4F58'} fontFamily="Inter">
          {found ? 'OK' : '--'}
        </text>
        <circle cx="186" cy="45" r="2.6" fill={found ? '#34D399' : '#C4BFB6'} />

        {/* cable colgando con el enchufe suelto */}
        <g className={found ? undefined : 'dc-cable'} style={{ transformBox: 'view-box', transformOrigin: '60px 76px' }}>
          <path d={found ? 'M60 76 C 60 110, 92 118, 104 150' : 'M60 76 C 58 112, 70 132, 66 152'} fill="none" stroke="#B9B3A8" strokeWidth="3" strokeLinecap="round" style={{ transition: 'd .6s' }} />
          <g transform={found ? 'translate(104 150) rotate(-30)' : 'translate(66 152)'} style={{ transition: 'transform .6s' }}>
            <rect x="-8" y="0" width="16" height="15" rx="4" fill="#4B4F58" />
            <path d="M-4 15v6M4 15v6" stroke="#9AA0AA" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        </g>
        {/* chispitas de "desconectado" */}
        {!found && !searching && (
          <g className="dc-spark">
            <path d="M84 150l6-4M86 160h7M84 170l6 4" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}

        {/* wifi: tachado, buscando u ok */}
        <g transform="translate(176 104)">
          <circle cx="26" cy="30" r="30" fill="#fff" stroke="#E7E2DA" strokeWidth="1.5" />
          {[18, 12, 6].map((r, i) => (
            <path
              key={r}
              d={`M${26 - r} ${36 - r * 0.55}a${r} ${r} 0 0 1 ${r * 2} 0`}
              fill="none"
              stroke={found ? '#10B981' : searching ? '#3B82F6' : '#C9C3B9'}
              strokeWidth="3.2"
              strokeLinecap="round"
              className={searching ? 'dc-wave' : undefined}
              style={{ animationDelay: `${(2 - i) * 0.25}s` }}
            />
          ))}
          <circle cx="26" cy="40" r="3.4" fill={found ? '#10B981' : searching ? '#3B82F6' : '#C9C3B9'} />
          {!found && !searching && <path d="M10 16l32 32" stroke="#E11D48" strokeWidth="3.4" strokeLinecap="round" />}
        </g>
      </svg>
    </div>
  )
}
