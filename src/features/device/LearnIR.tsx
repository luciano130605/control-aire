import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { IcoCheck, IcoRadar } from '../../components/icons/Icons'
import { Card } from '../../components/ui/Card'
import { ShimmerButton } from '../../components/ui/ShimmerButton'
import { haptic } from '../../lib/haptics'

type Phase = 'idle' | 'listening' | 'done'

/** Aprender un código del control original (simulado). */
export function LearnIR({ onLearned }: { onLearned: () => void }) {
  const [phase, setPhase] = useState<Phase>('idle')

  useEffect(() => {
    if (phase === 'listening') {
      const t = window.setTimeout(() => {
        haptic(30)
        setPhase('done')
        onLearned()
      }, 2800)
      return () => window.clearTimeout(t)
    }
    if (phase === 'done') {
      const t = window.setTimeout(() => setPhase('idle'), 4500)
      return () => window.clearTimeout(t)
    }
  }, [phase, onLearned])

  return (
    <Card className="overflow-hidden rounded-[24px]">
      <div className="flex items-start gap-3.5">
        <div className="relative grid size-[52px] shrink-0 place-items-center">
          <AnimatePresence>
            {phase === 'listening' &&
              [0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="absolute inset-0 rounded-full border-2 border-ice"
                  initial={{ scale: 0.6, opacity: 0.8 }}
                  animate={{ scale: 1.9, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.6, ease: 'easeOut' }}
                />
              ))}
          </AnimatePresence>
          <motion.span animate={phase === 'listening' ? { rotate: 360 } : { rotate: 0 }} transition={phase === 'listening' ? { duration: 2, repeat: Infinity, ease: 'linear' } : { duration: 0.4 }}>
            <IcoRadar size={40} />
          </motion.span>
        </div>
        <div>
          <div className="text-[15px] font-semibold">Aprender control remoto</div>
          <p className="mt-1 text-[12.5px] leading-snug text-mute">Apuntá el control al receptor IR del ESP32 y apretá un botón. Sirve si tu marca no se detecta sola.</p>
        </div>
      </div>

      <div className="mt-4">
        <AnimatePresence mode="wait" initial={false}>
          {phase === 'idle' && (
            <motion.div key="idle" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
              <ShimmerButton
                className="h-[50px] rounded-[18px] text-[15px]"
                onClick={() => {
                  haptic()
                  setPhase('listening')
                }}
              >
                Empezar a escuchar
              </ShimmerButton>
            </motion.div>
          )}
          {phase === 'listening' && (
            <motion.div key="listen" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="flex h-[50px] items-center justify-center gap-2.5 rounded-[18px] bg-[#E0EDFF] text-[14.5px] font-semibold text-[#1D4ED8]">
              <motion.span className="size-2 rounded-full bg-ice" animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 0.9, repeat: Infinity }} />
              Escuchando… apretá un botón
            </motion.div>
          )}
          {phase === 'done' && (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex h-[50px] items-center justify-center gap-2 rounded-[18px] bg-[#DCFCE7] text-[14.5px] font-semibold text-[#15803D]">
              <IcoCheck size={18} color="#15803D" /> Código recibido · LG2 0x88C0051
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Card>
  )
}
