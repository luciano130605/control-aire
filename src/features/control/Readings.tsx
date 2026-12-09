import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { AnimatedNumber } from '../../components/ui/AnimatedNumber'
import { fmt1, money } from '../../lib/format'
import type { Room } from '../../lib/types'
import { useStore } from '../../store/AppStore'

const TODAY_KWH = 4.2
const AVG_KWH = 5.6 // promedio diario (de ejemplo)

/** Lecturas de la pieza: temperatura con tendencia, humedad con anillo y consumo de hoy. */
export function Readings({ room }: { room: Room }) {
  return (
    <div className="grid grid-cols-[1.15fr_1fr_1fr] overflow-hidden rounded-[24px] border border-line bg-card">
      <TempCell key={room.id} room={room} />
      <HumidityCell value={room.humidity} />
      <EnergyCell />
    </div>
  )
}

/* ---------- temperatura: valor + mini línea de las últimas lecturas ---------- */
function TempCell({ room }: { room: Room }) {
  const [hist, setHist] = useState<number[]>(() => Array.from({ length: 12 }, (_, i) => room.current + (11 - i) * 0.08))
  const last = useRef(room.current)
  useEffect(() => {
    if (room.current === last.current) return
    last.current = room.current
    setHist((h) => [...h.slice(-19), room.current])
  }, [room.current])

  const first = hist[0] ?? room.current
  const trend = room.current - first
  const dir = Math.abs(trend) < 0.05 ? 'estable' : trend < 0 ? 'bajando' : 'subiendo'
  const color = dir === 'bajando' ? '#2563EB' : dir === 'subiendo' ? '#EA580C' : '#7A7D85'

  const W = 86
  const H = 26
  const min = Math.min(...hist) - 0.05
  const max = Math.max(...hist) + 0.05
  const pts = hist.map((v, i) => `${(i / (hist.length - 1)) * W},${H - ((v - min) / (max - min)) * H}`)
  const lastPt = pts[pts.length - 1]?.split(',').map(Number) ?? [W, H / 2]

  return (
    <div className="flex flex-col justify-between gap-2 p-3.5">
      <span className="text-[11.5px] font-medium text-mute">Temperatura</span>
      <div className="display text-[26px] leading-none font-semibold tabular-nums">
        <AnimatedNumber value={room.current} format={(n) => `${fmt1(n)}°`} />
      </div>
      <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="overflow-visible" aria-hidden>
        <defs>
          <linearGradient id="rd-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity=".18" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={`0,${H} ${pts.join(' ')} ${W},${H}`} fill="url(#rd-area)" />
        <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        <circle cx={lastPt[0]} cy={lastPt[1]} r="2.6" fill="#fff" stroke={color} strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="flex items-center gap-1 text-[11.5px] font-semibold" style={{ color }}>
        <motion.span animate={{ rotate: dir === 'bajando' ? 90 : dir === 'subiendo' ? -90 : 0 }} className="inline-block">
          →
        </motion.span>
        {dir}
      </span>
    </div>
  )
}

/* ---------- humedad: anillo + nivel de confort ---------- */
function HumidityCell({ value }: { value: number }) {
  const R = 20
  const C = 2 * Math.PI * R
  const comfy = value >= 40 && value <= 60
  const label = value < 40 ? 'Seco' : value > 60 ? 'Húmedo' : 'Confort'
  const color = comfy ? '#0D9488' : value > 60 ? '#2563EB' : '#D97706'
  return (
    <div className="flex flex-col justify-between gap-2 border-l border-line p-3.5">
      <span className="text-[11.5px] font-medium text-mute">Humedad</span>
      <div className="relative grid size-[52px] place-items-center">
        <svg width="52" height="52" viewBox="0 0 52 52" className="absolute inset-0 -rotate-90" aria-hidden>
          <circle cx="26" cy="26" r={R} fill="none" stroke="var(--color-ring)" strokeWidth="5" />
          <motion.circle cx="26" cy="26" r={R} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeDasharray={C} initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - value / 100) }} transition={{ type: 'spring', stiffness: 80, damping: 18 }} />
        </svg>
        <span className="text-[13px] font-bold tabular-nums">
          <AnimatedNumber value={value} />%
        </span>
      </div>
      <span className="flex items-center gap-1.5 text-[11.5px] font-semibold" style={{ color }}>
        <span className="size-1.5 rounded-full" style={{ background: color }} />
        {label}
      </span>
    </div>
  )
}

/* ---------- consumo de hoy: kWh + costo + barra contra el promedio ---------- */
function EnergyCell() {
  const { state } = useStore()
  const pct = Math.min(1, TODAY_KWH / AVG_KWH)
  return (
    <div className="flex flex-col justify-between gap-2 border-l border-line p-3.5">
      <span className="text-[11.5px] font-medium text-mute">Hoy</span>
      <div>
        <div className="display text-[22px] leading-none font-semibold tabular-nums">
          <AnimatedNumber value={TODAY_KWH} format={(n) => fmt1(n)} />
          <span className="ml-0.5 text-[12px] font-semibold tracking-normal text-mute">kWh</span>
        </div>
        <div className="mt-1 text-[12px] font-semibold text-ink/70 tabular-nums">{money(TODAY_KWH * state.tariff.kwhPrice)}</div>
      </div>
      <div>
        <div className="h-[6px] overflow-hidden rounded-full bg-[var(--color-ring)]">
          <motion.div className="h-full rounded-full bg-gradient-to-r from-[#6EE7B7] to-[#10B981]" initial={{ width: 0 }} animate={{ width: `${pct * 100}%` }} transition={{ type: 'spring', stiffness: 90, damping: 18, delay: 0.2 }} />
        </div>
        <span className="mt-1 block text-[10.5px] font-medium text-mute">−{Math.round((1 - pct) * 100)}% vs promedio</span>
      </div>
    </div>
  )
}
