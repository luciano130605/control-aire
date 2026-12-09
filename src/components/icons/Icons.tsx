/**
 * Set de íconos propio: glifos a color con degradé y brillo.
 * Todos usan viewBox 24 y reciben `size`. Los ids de degradé son únicos por instancia (useId).
 */
import { useId, type ReactNode, type SVGProps } from 'react'
import type { Mode } from '../../lib/types'

type P = { size?: number; className?: string } & Omit<SVGProps<SVGSVGElement>, 'children'>

function Svg({ size = 24, children, ...rest }: P & { children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden {...rest}>
      {children}
    </svg>
  )
}

function useG(a: string, b: string, dir: 'v' | 'd' = 'd') {
  const id = useId().replace(/:/g, '')
  // userSpaceOnUse: funciona también en trazos rectos (bbox de ancho 0)
  const coords = dir === 'v' ? { x1: 12, y1: 2, x2: 12, y2: 22 } : { x1: 2, y1: 2, x2: 22, y2: 22 }
  const def = (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" {...coords}>
      <stop offset="0" stopColor={a} />
      <stop offset="1" stopColor={b} />
    </linearGradient>
  )
  return [`url(#${id})`, def] as const
}

/* ---------------- modos ---------------- */

export function IcoSnow(p: P) {
  const [g, def] = useG('#8BE0FF', '#2F6BFF')
  const arms = [0, 60, 120]
  return (
    <Svg {...p}>
      <defs>{def}</defs>
      {arms.map((r) => (
        <g key={r} transform={`rotate(${r} 12 12)`} stroke={g} strokeWidth="2.2" strokeLinecap="round">
          <path d="M12 2.5v19" />
          <path d="M9.4 4.6 12 6.6l2.6-2M9.4 19.4l2.6-2 2.6 2" />
        </g>
      ))}
      <circle cx="12" cy="12" r="2.6" fill="#fff" stroke={g} strokeWidth="1.6" />
    </Svg>
  )
}

export function IcoSun(p: P) {
  const [g, def] = useG('#FFE27A', '#FF7A1A')
  return (
    <Svg {...p}>
      <defs>{def}</defs>
      <g stroke={g} strokeWidth="2.2" strokeLinecap="round">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
          <path key={r} d="M12 1.8v2.4" transform={`rotate(${r} 12 12)`} />
        ))}
      </g>
      <circle cx="12" cy="12" r="5.6" fill={g} />
      <path d="M9.3 10.4a3.2 3.2 0 0 1 2.4-2" stroke="#fff" strokeOpacity=".75" strokeWidth="1.6" strokeLinecap="round" />
    </Svg>
  )
}

export function IcoDrop(p: P) {
  const [g, def] = useG('#6EF2DA', '#0B8C82', 'v')
  return (
    <Svg {...p}>
      <defs>{def}</defs>
      <path d="M12 2.2c3.6 4.2 6.6 8 6.6 11.5a6.6 6.6 0 0 1-13.2 0C5.4 10.2 8.4 6.4 12 2.2Z" fill={g} />
      <path d="M8.8 14.4a3.4 3.4 0 0 0 2.6 3.1" stroke="#fff" strokeOpacity=".8" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="15.3" cy="11.2" r="1.1" fill="#fff" fillOpacity=".55" />
    </Svg>
  )
}

export function IcoWind(p: P) {
  const [g, def] = useG('#D7C8FF', '#7A3BFF')
  return (
    <Svg {...p}>
      <defs>{def}</defs>
      <g stroke={g} strokeWidth="2.3" strokeLinecap="round" fill="none">
        <path d="M2.5 8.2h11.2a2.9 2.9 0 1 0-2.9-2.9" />
        <path d="M2.5 12.2h16.4a2.8 2.8 0 1 1-2.8 2.8" />
        <path d="M2.5 16.2h7.6a2.5 2.5 0 1 1-2.5 2.5" opacity=".75" />
      </g>
    </Svg>
  )
}

/* ---------------- escenas ---------------- */

export function IcoMoon(p: P) {
  const [g, def] = useG('#B9A8FF', '#4338CA')
  return (
    <Svg {...p}>
      <defs>{def}</defs>
      <path d="M19.6 14.6A8.2 8.2 0 0 1 9.4 4.4a8.2 8.2 0 1 0 10.2 10.2Z" fill={g} />
      <path d="M17.2 3.2l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5.5-1.3ZM20.6 8.3l.3.8.8.3-.8.3-.3.8-.3-.8-.8-.3.8-.3.3-.8Z" fill="#FFD66B" />
      <path d="M6.6 14.8a5 5 0 0 0 3 2.9" stroke="#fff" strokeOpacity=".55" strokeWidth="1.5" strokeLinecap="round" />
    </Svg>
  )
}

export function IcoBolt(p: P) {
  const [g, def] = useG('#FFE45C', '#FF8A00', 'v')
  return (
    <Svg {...p}>
      <defs>{def}</defs>
      <path d="M13.6 1.8 4.8 13.2c-.4.5 0 1.2.6 1.2h5.4l-1.4 7.4c-.1.6.6.9 1 .4l8.8-11.4c.4-.5 0-1.2-.6-1.2h-5.4l1.4-7.4c.1-.6-.6-.9-1-.4Z" fill={g} />
      <path d="M11.6 6.2 8.4 10.4" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" strokeLinecap="round" />
    </Svg>
  )
}

export function IcoLeaf(p: P) {
  const [g, def] = useG('#9BF08A', '#14A34A')
  return (
    <Svg {...p}>
      <defs>{def}</defs>
      <path d="M20.4 3.4C9.8 3 4 7.8 4 14.2c0 1.6.4 3 1 4.2 8.2.6 14.8-4 15.4-15Z" fill={g} />
      <path d="M3.2 21c3-4.6 6.6-8 11.2-10.4" stroke="#0E6B33" strokeOpacity=".55" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8 9.2c1.4-1.6 3.4-2.6 5.6-3" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" strokeLinecap="round" />
    </Svg>
  )
}

export function IcoHome(p: P) {
  const [g, def] = useG('#FFA8C5', '#E5336D')
  return (
    <Svg {...p}>
      <defs>{def}</defs>
      <path d="M3.2 10.6 11 3.9a1.6 1.6 0 0 1 2 0l7.8 6.7c.3.3.5.7.5 1.1v8.1c0 .9-.7 1.6-1.6 1.6H4.3c-.9 0-1.6-.7-1.6-1.6v-8.1c0-.4.2-.8.5-1.1Z" fill={g} />
      <rect x="9.4" y="14" width="5.2" height="7.6" rx="1.4" fill="#fff" fillOpacity=".9" />
      <circle cx="13.2" cy="17.8" r=".7" fill="#E5336D" />
    </Svg>
  )
}

/* ---------------- utilidades ---------------- */

export function IcoTimer(p: P) {
  const [g, def] = useG('#7DE7FF', '#2563EB')
  return (
    <Svg {...p}>
      <defs>{def}</defs>
      <rect x="9.4" y="1.6" width="5.2" height="2.6" rx="1.1" fill={g} />
      <circle cx="12" cy="13.4" r="8.2" fill={g} />
      <circle cx="12" cy="13.4" r="6" fill="#fff" />
      <path d="M12 13.4V9.6" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 13.4 14.6 15" stroke="#7DE7FF" strokeWidth="2" strokeLinecap="round" />
    </Svg>
  )
}

export function IcoCalendar(p: P) {
  const [g, def] = useG('#FF9F7A', '#F43F5E')
  return (
    <Svg {...p}>
      <defs>{def}</defs>
      <rect x="2.8" y="4" width="18.4" height="17.2" rx="4" fill="#fff" stroke="#E7E2DA" strokeWidth="1.2" />
      <path d="M2.8 8a4 4 0 0 1 4-4h10.4a4 4 0 0 1 4 4v1.4H2.8V8Z" fill={g} />
      <path d="M8 2.4v3.4M16 2.4v3.4" stroke="#7F1D1D" strokeOpacity=".5" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="6.4" y="12.4" width="3.2" height="3.2" rx="1" fill={g} />
      <rect x="10.4" y="12.4" width="3.2" height="3.2" rx="1" fill="#F2EEE8" />
      <rect x="14.4" y="12.4" width="3.2" height="3.2" rx="1" fill="#F2EEE8" />
      <rect x="6.4" y="16.4" width="3.2" height="3.2" rx="1" fill="#F2EEE8" />
    </Svg>
  )
}

export function IcoChip(p: P) {
  const [g, def] = useG('#3A3F4B', '#0E1014')
  return (
    <Svg {...p}>
      <defs>{def}</defs>
      <g stroke="#9AA0AA" strokeWidth="1.6" strokeLinecap="round">
        {[8, 12, 16].map((v) => (
          <g key={v}>
            <path d={`M${v} 1.8v2.4M${v} 19.8v2.4M1.8 ${v}h2.4M19.8 ${v}h2.4`} />
          </g>
        ))}
      </g>
      <rect x="4.6" y="4.6" width="14.8" height="14.8" rx="3.6" fill={g} />
      <rect x="8.4" y="8.4" width="7.2" height="7.2" rx="1.8" fill="#5AE0A0" />
      <path d="M7 7.4h3" stroke="#fff" strokeOpacity=".35" strokeWidth="1.2" strokeLinecap="round" />
    </Svg>
  )
}

export function IcoWifi({ level = 3, ...p }: P & { level?: number }) {
  const [g, def] = useG('#6EE7B7', '#059669')
  const arcs = ['M2.6 9.2a13.4 13.4 0 0 1 18.8 0', 'M5.6 12.4a9 9 0 0 1 12.8 0', 'M8.6 15.6a4.6 4.6 0 0 1 6.8 0']
  return (
    <Svg {...p}>
      <defs>{def}</defs>
      {arcs.map((d, i) => (
        <path key={d} d={d} stroke={3 - i <= level ? g : '#E3DFD8'} strokeWidth="2.4" strokeLinecap="round" />
      ))}
      <circle cx="12" cy="19.2" r="1.9" fill={g} />
    </Svg>
  )
}

export function IcoRadar(p: P) {
  const [g, def] = useG('#93C5FD', '#2563EB')
  return (
    <Svg {...p}>
      <defs>{def}</defs>
      <circle cx="12" cy="12" r="9.4" stroke={g} strokeWidth="1.6" opacity=".45" />
      <circle cx="12" cy="12" r="5.6" stroke={g} strokeWidth="1.8" opacity=".75" />
      <path d="M12 12 18.6 5.4A9.4 9.4 0 0 1 21.4 12H12Z" fill={g} opacity=".85" />
      <circle cx="12" cy="12" r="2" fill="#2563EB" />
    </Svg>
  )
}

export function IcoBell(p: P) {
  const [g, def] = useG('#FFD36B', '#F59E0B', 'v')
  return (
    <Svg {...p}>
      <defs>{def}</defs>
      <path d="M12 2.6a6.4 6.4 0 0 0-6.4 6.4v3.6L4 15.8c-.4.7.1 1.6.9 1.6h14.2c.8 0 1.3-.9.9-1.6l-1.6-3.2V9A6.4 6.4 0 0 0 12 2.6Z" fill={g} />
      <path d="M9.4 19.2a2.7 2.7 0 0 0 5.2 0" stroke="#B45309" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M8.6 8.4A3.6 3.6 0 0 1 11 5.6" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="18.4" cy="4.8" r="2.6" fill="#F43F5E" stroke="#fff" strokeWidth="1.4" />
    </Svg>
  )
}

export function IcoEnergy(p: P) {
  const [g, def] = useG('#A7F3D0', '#10B981')
  return (
    <Svg {...p}>
      <defs>{def}</defs>
      <rect x="2.4" y="2.4" width="19.2" height="19.2" rx="6" fill={g} />
      <path d="M13 5.6 8 12.6h3.6L10.8 18.4l5-7h-3.6L13 5.6Z" fill="#fff" />
    </Svg>
  )
}

export function IcoCoin(p: P) {
  const [g, def] = useG('#FFE07A', '#F59E0B')
  return (
    <Svg {...p}>
      <defs>{def}</defs>
      <ellipse cx="12" cy="16.4" rx="8.6" ry="4.6" fill="#D97706" />
      <ellipse cx="12" cy="13.6" rx="8.6" ry="4.6" fill={g} />
      <ellipse cx="12" cy="13.6" rx="5.2" ry="2.5" stroke="#fff" strokeOpacity=".7" strokeWidth="1.3" />
      <ellipse cx="12" cy="9.6" rx="8.6" ry="4.6" fill={g} />
      <ellipse cx="12" cy="9.6" rx="5.2" ry="2.5" stroke="#fff" strokeOpacity=".8" strokeWidth="1.3" />
    </Svg>
  )
}

export function IcoThermo(p: P) {
  const [g, def] = useG('#FF8A8A', '#E11D48', 'v')
  return (
    <Svg {...p}>
      <defs>{def}</defs>
      <path d="M9 14.4V5a3 3 0 1 1 6 0v9.4a5 5 0 1 1-6 0Z" fill="#fff" stroke="#E7E2DA" strokeWidth="1.3" />
      <circle cx="12" cy="17.6" r="3.2" fill={g} />
      <rect x="10.9" y="7.2" width="2.2" height="10" rx="1.1" fill={g} />
      <path d="M16.8 5.4h2.6M16.8 8.6h1.8M16.8 11.8h2.6" stroke="#C9C3B9" strokeWidth="1.4" strokeLinecap="round" />
    </Svg>
  )
}

export function IcoRefresh(p: P) {
  const [g, def] = useG('#C4B5FD', '#6D28D9')
  return (
    <Svg {...p}>
      <defs>{def}</defs>
      <path d="M19.6 9.4A8 8 0 0 0 5 7.6M4.4 14.6A8 8 0 0 0 19 16.4" stroke={g} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M4.4 3.6v4.6H9M19.6 20.4v-4.6H15" stroke={g} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}

export function IcoGear(p: P) {
  const [g, def] = useG('#4B5060', '#14161B')
  return (
    <Svg {...p}>
      <defs>{def}</defs>
      <path
        d="M10.3 2.6h3.4l.6 2.4 1.6.9 2.4-.7 1.7 2.9-1.8 1.7v1.9l1.8 1.7-1.7 2.9-2.4-.7-1.6.9-.6 2.4h-3.4l-.6-2.4-1.6-.9-2.4.7-1.7-2.9 1.8-1.7v-1.9L3.9 8.1l1.7-2.9 2.4.7 1.6-.9.7-2.4Z"
        fill={g}
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3.1" fill="#7DD3FC" />
    </Svg>
  )
}

export function IcoPower({ color = '#fff', ...p }: P & { color?: string }) {
  return (
    <Svg {...p}>
      <path d="M12 3v8.4" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M17.6 6.6a8 8 0 1 1-11.2 0" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
    </Svg>
  )
}

export function IcoPlus({ color = 'currentColor', ...p }: P & { color?: string }) {
  return (
    <Svg {...p}>
      <path d="M12 5v14M5 12h14" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
    </Svg>
  )
}

export function IcoMinus({ color = 'currentColor', ...p }: P & { color?: string }) {
  return (
    <Svg {...p}>
      <path d="M5 12h14" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
    </Svg>
  )
}

export function IcoTrash(p: P) {
  return (
    <Svg {...p}>
      <path d="M4 6.6h16M9.4 6.6V4.8c0-.7.6-1.2 1.2-1.2h2.8c.7 0 1.2.5 1.2 1.2v1.8" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <path d="M5.8 6.6h12.4l-.9 12.2a2 2 0 0 1-2 1.8H8.7a2 2 0 0 1-2-1.8L5.8 6.6Z" fill="#fff" fillOpacity=".95" />
      <path d="M10 10.6v6M14 10.6v6" stroke="#E11D48" strokeWidth="1.8" strokeLinecap="round" />
    </Svg>
  )
}

export function IcoCheck({ color = 'currentColor', ...p }: P & { color?: string }) {
  return (
    <Svg {...p}>
      <path d="m5 12.6 4.4 4.4L19 7.4" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}

export function IcoChevron({ color = 'currentColor', ...p }: P & { color?: string }) {
  return (
    <Svg {...p}>
      <path d="m9 5 7 7-7 7" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}

/* ---------------- barra de pestañas (monocromo, se rellenan al activarse) ---------------- */

type TabP = P & { active?: boolean }

export function TabControl({ active, ...p }: TabP) {
  return (
    <Svg {...p}>
      <path d="M4.6 17.4a8.6 8.6 0 1 1 14.8 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      {active && <path d="M4.6 17.4a8.6 8.6 0 0 1 7.4-13" stroke="#3B82F6" strokeWidth="2.6" strokeLinecap="round" />}
      <circle cx="12" cy="13.6" r={active ? 3.2 : 2.6} fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" />
      <path d="M8.4 20.6h7.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </Svg>
  )
}

export function TabSchedule({ active, ...p }: TabP) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="12" r="9" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" />
      <path d="M12 7.2V12l3.2 2.2" stroke={active ? '#fff' : 'currentColor'} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      {active && <circle cx="18.6" cy="5.4" r="2.6" fill="#F43F5E" stroke="#fff" strokeWidth="1.4" />}
    </Svg>
  )
}

export function TabUsage({ active, ...p }: TabP) {
  return (
    <Svg {...p}>
      <rect x="3.4" y="11.6" width="4.2" height="8.8" rx="1.6" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" />
      <rect x="9.9" y="3.6" width="4.2" height="16.8" rx="1.6" fill={active ? '#10B981' : 'none'} stroke={active ? '#10B981' : 'currentColor'} strokeWidth="2" />
      <rect x="16.4" y="8.4" width="4.2" height="12" rx="1.6" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" />
    </Svg>
  )
}

export function TabDevice({ active, ...p }: TabP) {
  return (
    <Svg {...p}>
      <path d="M9 2.6v2.4M15 2.6v2.4M9 19v2.4M15 19v2.4M2.6 9h2.4M2.6 15h2.4M19 9h2.4M19 15h2.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <rect x="5" y="5" width="14" height="14" rx="3.4" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" />
      <rect x="9.2" y="9.2" width="5.6" height="5.6" rx="1.4" fill={active ? '#5AE0A0' : 'none'} stroke={active ? '#5AE0A0' : 'currentColor'} strokeWidth="1.8" />
    </Svg>
  )
}

export const MODE_ICON: Record<Mode, (p: P) => ReactNode> = { cool: IcoSnow, heat: IcoSun, dry: IcoDrop, fan: IcoWind }
export const SCENE_ICON: Record<string, (p: P) => ReactNode> = { sleep: IcoMoon, eco: IcoLeaf, turbo: IcoBolt, home: IcoHome }
