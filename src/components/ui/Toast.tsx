import { AnimatePresence, motion } from 'motion/react'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { IcoCheck } from '../icons/Icons'

type Toast = { id: number; text: string }
const ToastCtx = createContext<(text: string) => void>(() => {})

const VISIBLE_MS = 1600

/**
 * Un solo aviso a la vez: si llega otro mientras se ve uno, lo reemplaza en el mismo lugar
 * (nunca se apilan). Si el texto es el mismo, solo se extiende el tiempo en pantalla.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null)
  const seq = useRef(0)
  const timer = useRef<number | undefined>(undefined)

  const show = useCallback((text: string) => {
    setToast((cur) => (cur && cur.text === text ? cur : { id: ++seq.current, text }))
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(null), VISIBLE_MS)
  }, [])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div className="pointer-events-none absolute inset-x-0 bottom-[calc(90px+var(--sb))] z-50 flex justify-center" aria-live="polite">
        <AnimatePresence>
          {toast && (
            <motion.div
              key="toast"
              layout
              initial={{ opacity: 0, y: 18, scale: 0.9, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: 12, scale: 0.95, filter: 'blur(4px)' }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="glass flex items-center gap-2 overflow-hidden rounded-full py-2.5 pr-4 pl-2.5 text-[13px] font-semibold whitespace-nowrap text-ink"
            >
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-ice text-white">
                <IcoCheck size={13} color="currentColor" />
              </span>
              {/* el texto cambia en el lugar, con un fundido corto */}
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={toast.id}
                  layout="position"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18 }}
                >
                  {toast.text}
                </motion.span>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  )
}

export const useToast = () => useContext(ToastCtx)
