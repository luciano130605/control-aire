import { gsap } from 'gsap'
import { InertiaPlugin } from 'gsap/InertiaPlugin'
import { motion, useSpring, useTransform } from 'motion/react'
import { useEffect, useRef, type PointerEvent } from 'react'
import { RollingDigits } from '../../components/ui/RollingDigits'
import { MODE_TONE, TEMP_MAX, TEMP_MIN } from '../../lib/constants'
import { fmt1 } from '../../lib/format'
import { haptic } from '../../lib/haptics'
import { modeSoft, modeText } from '../../lib/theme'
import type { Room } from '../../lib/types'

gsap.registerPlugin(InertiaPlugin)

const SIZE = 260
const C0 = SIZE / 2
const R = 112 // anillo exterior: temperatura objetivo
const START = 135 // grados donde empieza el arco
const SWEEP = 270
const RANGE = TEMP_MAX - TEMP_MIN
const STEP_DEG = SWEEP / RANGE

const circ = (r: number) => 2 * Math.PI * r
const fracOf = (t: number) => Math.min(1, Math.max(0, (t - TEMP_MIN) / RANGE))
const tempOfAngle = (deg: number) => Math.round(TEMP_MIN + Math.min(SWEEP, Math.max(0, deg)) / STEP_DEG)
const polar = (r: number, f: number) => {
  const a = ((START + SWEEP * f) * Math.PI) / 180
  return [C0 + r * Math.cos(a), C0 + r * Math.sin(a)] as const
}

function status(room: Room): { text: string; tone: 'mode' | 'done' | 'off' } {
  if (!room.on) return { text: `Apagado · ${fmt1(room.current)}° ahora`, tone: 'off' }
  if (room.smart && room.compressor === false && (room.mode === 'cool' || room.mode === 'heat'))
    return { text: `Termostato en pausa · ${fmt1(room.current)}°`, tone: 'done' }
  const diff = room.current - room.target
  if (room.mode === 'cool') return diff > 0.05 ? { text: `Enfriando · ${fmt1(room.current)}° ahora`, tone: 'mode' } : { text: 'Temperatura alcanzada', tone: 'done' }
  if (room.mode === 'heat') return diff < -0.05 ? { text: `Calentando · ${fmt1(room.current)}° ahora`, tone: 'mode' } : { text: 'Temperatura alcanzada', tone: 'done' }
  if (room.mode === 'dry') return { text: `Deshumidificando · ${room.humidity}%`, tone: 'mode' }
  return { text: `Ventilando · ${fmt1(room.current)}° ahora`, tone: 'mode' }
}

interface Props {
  room: Room
  onChange: (t: number) => void
  onCommit: (t: number) => void
  /** tocar el número abre el selector de temperatura */
  onPickNumber: () => void
}

/**
 * Dial de temperatura.
 * - Se arrastra desde cualquier punto del arco (la perilla va adonde está el dedo).
 * - Al soltar con un gesto rápido sigue girando un poco y frena (GSAP InertiaPlugin).
 * - Tocar un punto del arco salta a esa temperatura. Flechas del teclado también funcionan.
 */
export function Dial({ room, onChange, onCommit, onPickNumber }: Props) {
  const tone = MODE_TONE[room.mode]
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  /* arco con resorte (Motion) */
  const target = useSpring(fracOf(room.target), { stiffness: 260, damping: 28 })
  useEffect(() => target.set(fracOf(room.target)), [room.target, target])
  const dash = useTransform(target, (f) => `${Math.max(circ(R) * 0.75 * f, 0.01)} ${circ(R)}`)
  const kx = useTransform(target, (f) => polar(R, f)[0])
  const ky = useTransform(target, (f) => polar(R, f)[1])

  const svgRef = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)
  const samples = useRef<{ t: number; a: number }[]>([])
  const throwTween = useRef<gsap.core.Tween | null>(null)
  const last = useRef(room.target)
  last.current = room.target

  useEffect(() => () => void throwTween.current?.kill(), [])

  const emit = (deg: number) => {
    const t = tempOfAngle(deg)
    if (t !== last.current) {
      last.current = t
      haptic(4)
      onChange(t)
    }
  }

  /** Ángulo (0–270) del puntero sobre el arco, o null si tocó el centro. */
  const angleAt = (e: PointerEvent) => {
    const r = svgRef.current!.getBoundingClientRect()
    const dx = e.clientX - (r.left + r.width / 2)
    const dy = e.clientY - (r.top + r.height / 2)
    const dist = Math.hypot(dx, dy) / (r.width / SIZE)
    let rel = ((((Math.atan2(dy, dx) * 180) / Math.PI - START) % 360) + 360) % 360
    if (rel > SWEEP) rel = rel > SWEEP + 45 ? 0 : SWEEP
    return { rel, center: dist < R - 40 }
  }

  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    if (!room.on) return
    const { rel, center } = angleAt(e)
    if (center) return // tocar el número no mueve nada
    throwTween.current?.kill()
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    samples.current = [{ t: performance.now(), a: rel }]
    emit(rel)
  }

  const onMove = (e: PointerEvent) => {
    if (!dragging.current) return
    const { rel } = angleAt(e)
    const now = performance.now()
    samples.current = [...samples.current.filter((s) => now - s.t < 100), { t: now, a: rel }]
    emit(rel)
  }

  const onUp = () => {
    if (!dragging.current) return
    dragging.current = false
    const ss = samples.current
    const first = ss[0]
    const lastS = ss[ss.length - 1]
    const dt = first && lastS ? (lastS.t - first.t) / 1000 : 0
    const velocity = dt > 0.016 && first && lastS ? (lastS.a - first.a) / dt : 0 // grados por segundo

    if (reduce || Math.abs(velocity) < 150 || !lastS) {
      onCommit(last.current)
      return
    }
    // inercia: sigue girando con la velocidad del gesto y frena en un grado entero
    const obj = { a: lastS.a }
    throwTween.current = gsap.to(obj, {
      inertia: { a: { velocity, min: 0, max: SWEEP, end: (v: number) => Math.round(v / STEP_DEG) * STEP_DEG } },
      onUpdate: () => emit(obj.a),
      onComplete: () => onCommit(last.current),
    })
  }

  const s = status(room)
  const pillBg = s.tone === 'off' ? '#ECE9E3' : s.tone === 'done' ? '#DCFCE7' : modeSoft(room.mode)
  const pillFg = s.tone === 'off' ? '#7A7D85' : s.tone === 'done' ? '#15803D' : modeText(room.mode)

  return (
    <div className="relative mx-auto size-[260px]" data-no-swipe>
      <motion.div
        aria-hidden
        className="absolute -inset-8 rounded-full"
        animate={{
          background: `radial-gradient(circle, ${room.on ? tone.from : '#D8D4CD'}55 0%, transparent 62%)`,
          opacity: room.on ? [0.9, 0.55, 0.9] : 0.25,
          scale: room.on ? [1, 1.06, 1] : 1,
        }}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
      />
      <svg
        ref={svgRef}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className={`relative touch-none overflow-visible outline-none ${room.on ? 'cursor-grab active:cursor-grabbing' : 'cursor-not-allowed'}`}
        role="slider"
        aria-label="Temperatura objetivo"
        aria-valuemin={TEMP_MIN}
        aria-valuemax={TEMP_MAX}
        aria-valuenow={room.target}
        aria-valuetext={`${room.target} grados`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        tabIndex={0}
        onKeyDown={(e) => {
          if (!room.on) return
          const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : 0
          if (!d) return
          e.preventDefault()
          const t = Math.min(TEMP_MAX, Math.max(TEMP_MIN, room.target + d))
          onChange(t)
          onCommit(t)
        }}
      >
        <defs>
          <linearGradient id="dial" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor={room.on ? tone.from : '#D6D2CB'} />
            <stop offset="1" stopColor={room.on ? tone.to : '#B5B0A8'} />
          </linearGradient>
        </defs>
        {Array.from({ length: RANGE + 1 }, (_, i) => {
          const [x1, y1] = polar(R - 22, i / RANGE)
          const [x2, y2] = polar(R - (i % 2 ? 17 : 13), i / RANGE)
          const on = room.on && i <= room.target - TEMP_MIN
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={on ? tone.to : '#D8D3CB'} strokeOpacity={on ? 0.55 : 1} strokeWidth="1.6" strokeLinecap="round" style={{ transition: 'stroke .3s' }} />
        })}
        {/* anillo exterior: objetivo */}
        <circle cx={C0} cy={C0} r={R} fill="none" stroke="#E7E3DC" strokeWidth="15" strokeLinecap="round" strokeDasharray={`${circ(R) * 0.75} ${circ(R)}`} transform={`rotate(${START} ${C0} ${C0})`} />
        <motion.circle cx={C0} cy={C0} r={R} fill="none" stroke="url(#dial)" strokeWidth="15" strokeLinecap="round" style={{ strokeDasharray: dash }} transform={`rotate(${START} ${C0} ${C0})`} />
        {/* perilla */}
        <motion.circle cx={kx} cy={ky} r="14" fill="#fff" stroke={room.on ? tone.to : '#B5B0A8'} strokeWidth="4" style={{ filter: 'drop-shadow(0 3px 6px rgba(0,0,0,.18))' }} />
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[13px] font-medium text-mute">Objetivo</span>
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          disabled={!room.on}
          onClick={() => {
            haptic()
            onPickNumber()
          }}
          aria-label={`Temperatura objetivo ${room.target} grados. Tocá para elegirla`}
          className={`display pointer-events-auto flex items-start rounded-3xl px-2 text-[84px] leading-none font-semibold transition-colors ${room.on ? 'text-ink' : 'text-[#B9B4AC]'}`}
        >
          <RollingDigits value={room.target} />
          <span className="mt-2 text-[32px]">°</span>
        </motion.button>
        <motion.span layout className="mt-2.5 rounded-full px-3 py-1.5 text-[12.5px] font-semibold whitespace-nowrap" style={{ background: pillBg, color: pillFg, transition: 'background .3s, color .3s' }}>
          {s.tone === 'done' ? '✓ ' : ''}
          {s.text}
        </motion.span>
      </div>
    </div>
  )
}
