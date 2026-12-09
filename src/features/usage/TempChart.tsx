import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { fmt1 } from '../../lib/format'
import { TEMP_DAY } from './data'

/** Curva de temperatura del día, medida al ancho real del contenedor. */
export function TempChart({ now }: { now: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(300)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => e && setW(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const H = 86
  const min = Math.min(...TEMP_DAY) - 0.6
  const max = Math.max(...TEMP_DAY) + 0.6
  const pts = TEMP_DAY.map((t, i) => [(i / (TEMP_DAY.length - 1)) * w, H - ((t - min) / (max - min)) * H] as const)
  const d = pts.reduce((acc, [x, y], i) => {
    if (i === 0) return `M${x} ${y}`
    const [px, py] = pts[i - 1]!
    const cx = (px + x) / 2
    return `${acc} C${cx} ${py} ${cx} ${y} ${x} ${y}`
  }, '')
  const hour = new Date().getHours()
  const [nx, ny] = pts[hour] ?? pts[0]!

  return (
    <div ref={ref} className="relative mt-3 h-[86px]">
      <svg width={w} height={H} className="overflow-visible">
        <defs>
          <linearGradient id="tarea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F43F5E" stopOpacity=".22" />
            <stop offset="1" stopColor="#3B82F6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="tline" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#3B82F6" />
            <stop offset=".5" stopColor="#F43F5E" />
            <stop offset="1" stopColor="#3B82F6" />
          </linearGradient>
        </defs>
        <motion.path d={`${d} L${w} ${H} L0 ${H}Z`} fill="url(#tarea)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.6 }} />
        <motion.path d={d} fill="none" stroke="url(#tline)" strokeWidth="2.6" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.3, ease: [0.2, 0.8, 0.2, 1] }} />
        <line x1={nx} x2={nx} y1={0} y2={H} stroke="#16181D" strokeOpacity=".12" strokeDasharray="3 4" />
        <motion.circle cx={nx} cy={ny} r="9" fill="#F43F5E" opacity=".2" animate={{ r: [6, 11, 6] }} transition={{ duration: 2, repeat: Infinity }} />
        <circle cx={nx} cy={ny} r="4.5" fill="#fff" stroke="#F43F5E" strokeWidth="2.5" />
      </svg>
      <span className="sr-only">Temperatura actual {fmt1(now)} grados</span>
    </div>
  )
}
