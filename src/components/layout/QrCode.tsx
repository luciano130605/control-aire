import QRCode from 'qrcode'
import { useEffect, useState } from 'react'
import { siteUrl } from '../../hooks/useInstall'
import { cn } from '../../lib/cn'

/** QR que abre la app en el celu (apunta a la dirección pública de la app). */
export function QrCode({ className }: { className?: string }) {
  const [svg, setSvg] = useState('')
  useEffect(() => {
    QRCode.toString(siteUrl(), { type: 'svg', margin: 0, color: { dark: '#16181D', light: '#0000' } }).then(setSvg, () => setSvg(''))
  }, [])
  return (
    <div className={cn('flex items-center gap-4', className)}>
      <div className="rounded-[22px] border border-line bg-white p-3.5 shadow-[0_14px_34px_-16px_rgba(20,20,30,.3)]">
        <div role="img" aria-label="Código QR para abrir la app" className="size-[124px] [&>svg]:size-full" dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      <div>
        <p className="text-[15px] font-semibold">Abrilo en el celu</p>
        <p className="mt-0.5 text-[13px] text-mute">Escaneá con la cámara</p>
      </div>
    </div>
  )
}
