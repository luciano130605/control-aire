import { useId } from 'react'

/** Ícono de la app (el mismo de la PWA), dibujado en SVG para no depender de archivos. */
export function AppIcon({ size = 48, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, '')
  const bg = `bg${id}`
  const hl = `hl${id}`
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" className={className} aria-hidden>
      <defs>
<linearGradient id={bg} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7DD3FC"/><stop offset=".55" stopColor="#3B82F6"/><stop offset="1" stopColor="#1D4ED8"/></linearGradient>
<linearGradient id={hl} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".22"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></linearGradient>
</defs><rect x="0" y="0" width="512" height="512" rx="116" fill={`url(#${bg})`}/><rect x="0" y="0" width="512" height="256" rx="116" fill={`url(#${hl})`}/><g transform="translate(256 256) scale(0.9) translate(-256 -256)">
  <path d="M142.9 369.1A160 160 0 1 1 369.1 369.1" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="22" strokeLinecap="round"/>
  <path d="M142.9 369.1A160 160 0 0 1 307.8 104.6" fill="none" stroke="#fff" strokeWidth="22" strokeLinecap="round"/>
  <circle cx="307.8" cy="104.6" r="24" fill="#fff"/><circle cx="307.8" cy="104.6" r="11" fill="#2F6BFF"/>
  <path d="M256.0 164.0L256.0 348.0M231.0 184.0L256.0 203.0L281.0 184.0M231.0 328.0L256.0 309.0L281.0 328.0M335.7 210.0L176.3 302.0M305.9 198.3L301.9 229.5L330.9 241.7M181.1 270.3L210.1 282.5L206.1 313.7M335.7 302.0L176.3 210.0M330.9 270.3L301.9 282.5L305.9 313.7M206.1 198.3L210.1 229.5L181.1 241.7" fill="none" stroke="#fff" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round"/>
  <circle cx="256" cy="256" r="22" fill="#2F6BFF" stroke="#fff" strokeWidth="14"/>
</g>
    </svg>
  )
}
