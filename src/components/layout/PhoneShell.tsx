import type { ReactNode } from 'react'
import { useNow } from '../../hooks/useNow'
import { pad } from '../../lib/format'
import { QrCode } from './QrCode'

/**
 * En el celular la app ocupa toda la pantalla.
 * En pantallas grandes se muestra dentro de un marco de teléfono, con una intro y un QR.
 */
export function PhoneShell({ children }: { children: ReactNode }) {
  const now = useNow()
  return (
    <div className="flex h-full items-center justify-center gap-8 max-sm:block sm:p-6 lg:gap-20">
      {/* solo en pantallas grandes: en el celu se ve únicamente la app */}
      <aside className="hidden shrink-0 sm:block lg:max-w-[330px]">
        <h1 className="hidden text-[44px] leading-[1.04] font-bold tracking-[-1.6px] text-balance lg:block">Frío — control del aire</h1>
        <p className="mt-4 hidden text-[16px] leading-relaxed text-mute lg:block">
          React + TypeScript + Tailwind + Motion. Controla un split por infrarrojo con un ESP32 desde el celular.
        </p>
        <QrCode className="max-lg:flex-col max-lg:items-start lg:mt-8" />
      </aside>

      <div className="relative h-full w-full sm:h-[min(860px,calc(100dvh-48px))] sm:w-[400px] sm:shrink-0 sm:rounded-[58px] sm:bg-[#0E0F12] sm:p-[11px] sm:shadow-[0_50px_100px_-30px_rgba(20,20,30,.45)]">
        <div className="app relative h-full w-full overflow-hidden bg-paper sm:rounded-[47px]" style={{ overflow: 'clip' }}>
          {/* barra de estado simulada (solo escritorio) */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-30 hidden h-[52px] items-start justify-between px-8 pt-[15px] text-[14px] font-semibold text-ink sm:flex">
            <span>
              {pad(now.getHours())}:{pad(now.getMinutes())}
            </span>
            <span className="absolute top-[11px] left-1/2 h-[32px] w-[112px] -translate-x-1/2 rounded-full bg-[#0E0F12]" />
            <span className="flex items-center gap-1.5">
              <svg width="18" height="11" viewBox="0 0 18 11" fill="currentColor"><rect x="0" y="7" width="3" height="4" rx="1" /><rect x="5" y="5" width="3" height="6" rx="1" /><rect x="10" y="2.5" width="3" height="8.5" rx="1" /><rect x="15" y="0" width="3" height="11" rx="1" /></svg>
              <svg width="26" height="12" viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".4" /><rect x="2" y="2" width="16" height="8" rx="2" fill="currentColor" /><rect x="24" y="4" width="1.6" height="4" rx=".8" fill="currentColor" opacity=".4" /></svg>
            </span>
          </div>
          {children}
          {/* capa para hojas y diálogos (por encima de la barra de pestañas) */}
          <div id="app-overlay" className="pointer-events-none absolute inset-0 z-40 [&>*]:pointer-events-auto" />
        </div>
      </div>
    </div>
  )
}
