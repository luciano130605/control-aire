import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { useOnline } from '../../hooks/useOnline'
import { useStore } from '../../store/AppStore'

/** Avisos arriba: sin internet, o el ESP32 dejó de responder (con reintento). */
export function StatusBanner() {
  const online = useOnline()
  const { state, dispatch } = useStore()
  const [retrying, setRetrying] = useState(false)
  const espDown = !state.device.online

  const msg = !online
    ? { title: 'Sin internet', text: 'Los cambios se guardan y se envían al volver la conexión.', color: '#B45309', bg: '#FEF3C7' }
    : espDown
      ? { title: 'El ESP32 no responde', text: '¿Está enchufado y en el mismo Wi-Fi?', color: '#BE123C', bg: '#FFE4E6' }
      : null

  return (
    <AnimatePresence>
      {msg && (
        <motion.div
          key={msg.title}
          role="status"
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -80, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          className="glass absolute inset-x-3 top-[calc(var(--st)+4px)] z-40 flex items-center gap-3 rounded-[20px] p-3 pr-3.5"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full" style={{ background: msg.bg }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={msg.color} strokeWidth="2.4" strokeLinecap="round" aria-hidden>
              <path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.4a9 9 0 0 1 13 0M9 15.6a4.5 4.5 0 0 1 6 0M12 19h.01M3 3l18 18" />
            </svg>
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-semibold" style={{ color: msg.color }}>
              {msg.title}
            </div>
            <div className="truncate text-[12px] text-mute">{msg.text}</div>
          </div>
          {online && espDown && (
            <button
              type="button"
              disabled={retrying}
              onClick={() => {
                setRetrying(true)
                window.setTimeout(() => {
                  dispatch({ type: 'device/online', online: true })
                  setRetrying(false)
                }, 1600)
              }}
              className="rounded-full bg-strong px-3 py-1.5 text-[12.5px] font-semibold text-on-strong disabled:opacity-60"
            >
              {retrying ? 'Buscando…' : 'Reintentar'}
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
