import { AnimatePresence, motion, useDragControls } from 'motion/react'
import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

interface Props {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  /** sin título propio (el contenido trae su barra estilo iOS) */
  bare?: boolean
}

/** Hoja inferior que se cierra arrastrando hacia abajo, tocando afuera o con Escape. */
export function Sheet({ open, onClose, title, children, bare }: Props) {
  const controls = useDragControls()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const target = typeof document !== 'undefined' ? document.getElementById('app-overlay') : null
  if (!target) return null
  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="shade"
            className="absolute inset-0 z-40 bg-[#0E0F12]/25"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            key="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="glass glass-thick absolute inset-x-2 bottom-[calc(8px+var(--sb))] z-50 rounded-[34px] px-5 pt-2.5 pb-5"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 38 }}
            drag="y"
            dragControls={controls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.05, bottom: 0.7 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 600) onClose()
            }}
          >
            <div className="flex cursor-grab touch-none justify-center pt-1 pb-3 active:cursor-grabbing" onPointerDown={(e) => controls.start(e)}>
              <span className="h-[5px] w-10 rounded-full bg-ink/20" />
            </div>
            {!bare && <h3 className="mb-4 text-[21px] font-bold tracking-[-0.4px]">{title}</h3>}
            <div className="no-scrollbar -mx-5 max-h-[68dvh] overflow-y-auto px-5 pb-1">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    target,
  )
}
