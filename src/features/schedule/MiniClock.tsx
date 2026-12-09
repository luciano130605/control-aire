import { useRef } from 'react'

/** Ángulo continuo: elige el giro más corto para que la aguja no dé la vuelta entera. */
function useContinuous(angle: number) {
  const last = useRef(angle)
  let delta = ((angle - last.current) % 360 + 540) % 360 - 180
  if (delta === -180) delta = 180
  last.current += delta
  return last.current
}

/** Reloj chiquito cuyas agujas giran al mover la hora. Sol de día, luna de noche. */
export function MiniClock({ hour, minute, size = 64 }: { hour: number; minute: number; size?: number }) {
  const h = useContinuous((hour % 12) * 30 + minute * 0.5)
  const m = useContinuous(minute * 6)
  const day = hour >= 7 && hour < 20
  const hand = (deg: number) => ({
    transform: `rotate(${deg}deg)`,
    transformOrigin: '32px 32px',
    transformBox: 'view-box' as const,
    transition: 'transform .55s cubic-bezier(.34,1.56,.64,1)', // leve rebote al llegar
  })

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0">
      <circle cx="32" cy="32" r="29" fill={day ? '#FFF7E6' : '#EEF0FF'} stroke={day ? '#FCD9A0' : '#C7CCF5'} strokeWidth="2" style={{ transition: 'fill .5s, stroke .5s' }} />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1="32" y1="7" x2="32" y2={i % 3 === 0 ? 11.5 : 9.5} stroke="#B9B3A8" strokeWidth={i % 3 === 0 ? 2 : 1.3} strokeLinecap="round" transform={`rotate(${i * 30} 32 32)`} />
      ))}
      {/* sol o luna */}
      <circle cx="32" cy="44" r="3.4" fill="#FDBA4D" style={{ opacity: day ? 1 : 0, transition: 'opacity .4s' }} />
      <path d="M34.6 46.4a3.8 3.8 0 0 1-4.9-4.9 3.8 3.8 0 1 0 4.9 4.9Z" fill="#6366F1" style={{ opacity: day ? 0 : 1, transition: 'opacity .4s' }} />
      <line x1="32" y1="32" x2="32" y2="18" stroke="#16181D" strokeWidth="3.4" strokeLinecap="round" style={hand(h)} />
      <line x1="32" y1="32" x2="32" y2="11" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" style={hand(m)} />
      <circle cx="32" cy="32" r="3" fill="#16181D" stroke="#fff" strokeWidth="1.5" />
    </svg>
  )
}
