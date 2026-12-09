import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { haptic } from '../../lib/haptics'
import type { Room } from '../../lib/types'

export interface MenuAnchor {
  room: Room
  /** posición de la pastilla dentro de la app (px) */
  x: number
  y: number
  w: number
  h: number
  /** ancho de la app, para que el menú no se salga */
  aw: number
}

interface Props {
  anchor: MenuAnchor | null
  onClose: () => void
  onEdit: (r: Room) => void
  onDelete: (r: Room) => void
}

/** Menú contextual estilo iOS: fondo desenfocado, la pastilla "levantada" y opciones de vidrio. */
export function RoomMenu({ anchor, onClose, onEdit, onDelete }: Props) {
  const [confirm, setConfirm] = useState(false)
  useEffect(() => setConfirm(false), [anchor])
  useEffect(() => {
    if (!anchor) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [anchor, onClose])

  const target = document.getElementById('app-overlay')
  if (!target) return null

  return createPortal(
    <AnimatePresence>
      {anchor && (
        <motion.div key="menu" className="absolute inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          <div className="absolute inset-0 bg-[#0E0F12]/15 backdrop-blur-[10px]" onClick={onClose} />

          {/* la pastilla, levantada */}
          <motion.div
            className="absolute flex items-center gap-2 rounded-full bg-strong px-4 text-[13.5px] font-semibold text-on-strong shadow-[0_14px_30px_-10px_rgba(0,0,0,.45)]"
            style={{ left: anchor.x, top: anchor.y, height: anchor.h, minWidth: anchor.w }}
            initial={{ scale: 1 }}
            animate={{ scale: 1.08 }}
            transition={{ type: 'spring', stiffness: 420, damping: 20 }}
          >
            <span className="size-2 rounded-full bg-white/60" />
            {anchor.room.name}
          </motion.div>

          {/* opciones */}
          <motion.div
            className="glass glass-thick absolute w-[250px] overflow-hidden rounded-[22px]"
            style={{ left: Math.max(12, Math.min(anchor.x, anchor.aw - 262)), top: anchor.y + anchor.h + 12, transformOrigin: 'top left' }}
            initial={{ opacity: 0, scale: 0.6, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: 'spring', stiffness: 460, damping: 30 }}
          >
            <AnimatePresence mode="wait" initial={false}>
              {!confirm ? (
                <motion.div key="opts" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Item
                    label="Editar nombre y marca"
                    icon={<path d="M4 20h4L19 9l-4-4L4 16v4ZM14 6l4 4" />}
                    onClick={() => {
                      haptic(6)
                      onEdit(anchor.room)
                    }}
                  />
                  <Item
                    danger
                    label={`Eliminar ${anchor.room.name}`}
                    icon={<path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" />}
                    onClick={() => {
                      haptic(10)
                      setConfirm(true)
                    }}
                  />
                </motion.div>
              ) : (
                <motion.div key="confirm" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="p-4">
                  <p className="text-[14.5px] font-semibold">¿Eliminar {anchor.room.name}?</p>
                  <p className="mt-1 text-[12.5px] leading-snug text-mute">También se borran sus horarios. No se puede deshacer.</p>
                  <div className="mt-3.5 grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => setConfirm(false)} className="rounded-[14px] bg-black/5 py-2.5 text-[14px] font-semibold">
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        haptic(16)
                        onDelete(anchor.room)
                      }}
                      className="rounded-[14px] bg-[#E11D48] py-2.5 text-[14px] font-semibold text-white"
                    >
                      Eliminar
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    target,
  )
}

function Item({ label, icon, danger, onClick }: { label: string; icon: React.ReactNode; danger?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center justify-between border-b border-black/5 px-4 py-3.5 text-left text-[15.5px] last:border-0 active:bg-black/5 ${danger ? 'text-[#E11D48]' : 'text-ink'}`}
    >
      {label}
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {icon}
      </svg>
    </button>
  )
}
