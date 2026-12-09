import { motion } from 'motion/react'
import { MODE_TONE } from '../../lib/constants'
import type { Room } from '../../lib/types'

const FLOW_SPEED = { 0: 1.7, 1: 2.4, 2: 1.7, 3: 1.05 } as const
const LINES = [-58, -30, 0, 30, 58]

/** Ilustración del split con el aire saliendo (color según modo, velocidad según ventilador). */
export function SplitUnit({ room }: { room: Room }) {
  const tone = MODE_TONE[room.mode]
  const dur = FLOW_SPEED[room.fan]
  return (
    <div className="relative mx-auto h-[118px] w-[250px]" aria-hidden>
      <svg viewBox="0 0 250 118" className="absolute inset-0 overflow-visible">
        <defs>
          <linearGradient id="unit" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#ECE8E1" />
          </linearGradient>
          <linearGradient id="flow" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="66">
            <stop offset="0" stopColor={tone.to} stopOpacity=".9" />
            <stop offset="1" stopColor={tone.from} stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* sombra */}
        <ellipse cx="125" cy="52" rx="108" ry="6" fill="#000" opacity=".06" />
        {/* cuerpo */}
        <rect x="17" y="4" width="216" height="46" rx="14" fill="url(#unit)" stroke="#E2DDD5" />
        <path d="M29 12h120" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".9" />
        {/* rejilla */}
        <rect x="32" y="38" width="186" height="7" rx="3.5" fill="#DCD7CF" />
        {/* aleta */}
        <motion.rect
          x="34"
          y="40"
          width="182"
          height="4"
          rx="2"
          fill="#C9C3B9"
          style={{ originX: '125px', originY: '42px' }}
          animate={room.on ? { scaleY: room.swing ? [1, 1.8, 1] : 1.5 } : { scaleY: 0.6 }}
          transition={room.swing && room.on ? { duration: 3, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.4 }}
        />
        {/* display + led */}
        <rect x="178" y="14" width="34" height="16" rx="5" fill="#1B1D22" />
        <text x="195" y="26" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={room.on ? tone.from : '#4B4F58'} fontFamily="Inter" style={{ fontFeatureSettings: '"tnum"' }}>
          {room.on ? room.target : '--'}
        </text>
        <motion.circle cx="168" cy="22" r="2.6" animate={{ fill: room.on ? '#34D399' : '#C4BFB6' }} />
      </svg>

      {/* corriente de aire */}
      {room.on && (
        <motion.svg
          viewBox="0 0 250 70"
          className="absolute inset-x-0 top-[50px] overflow-visible"
          animate={room.swing ? { rotate: [-5, 5, -5] } : { rotate: 0 }}
          transition={room.swing ? { duration: 3, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.4 }}
          style={{ originX: 0.5, originY: 0 }}
        >
          {LINES.map((dx, i) => (
            <path
              key={i}
              className="airflow"
              d={`M${125 + dx * 0.55} 0 C ${125 + dx * 0.7} 18, ${125 + dx * 0.95 - 8} 36, ${125 + dx * 1.15} 64`}
              pathLength={100}
              stroke="url(#flow)"
              strokeWidth={i === 2 ? 3 : 2.4}
              strokeLinecap="round"
              fill="none"
              style={{ animationDuration: `${dur}s`, animationDelay: `${(i % 3) * (dur / 3)}s` }}
            />
          ))}
        </motion.svg>
      )}
    </div>
  )
}
