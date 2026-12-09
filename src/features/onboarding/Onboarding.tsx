import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { AppIcon } from '../../components/icons/AppIcon'
import { IcoChip, IcoSnow, IcoWifi } from '../../components/icons/Icons'
import { ShimmerButton } from '../../components/ui/ShimmerButton'
import { cn } from '../../lib/cn'
import { uid } from '../../lib/format'
import { haptic } from '../../lib/haptics'
import { useStore } from '../../store/AppStore'

const KEY = 'frio:onboarded'
export const isOnboarded = () => {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return true
  }
}
export const markOnboarded = () => {
  try {
    localStorage.setItem(KEY, '1')
  } catch {
    /* sin almacenamiento */
  }
}
export const resetOnboarding = () => {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* nada */
  }
}

const BRANDS = ['LG', 'BGH', 'Samsung', 'Surrey', 'Philco', 'Midea', 'Otra']

/** Bienvenida de primer uso: qué es, cómo funciona y cuál es tu aire. */
export function Onboarding({ onDone }: { onDone: () => void }) {
  const { dispatch } = useStore()
  const [step, setStep] = useState(0)
  const [name, setName] = useState('Dormitorio')
  const [brand, setBrand] = useState('LG')
  const go = (n: number) => {
    haptic(6)
    setStep(n)
  }
  const finish = (demo: boolean) => {
    haptic(18)
    if (!demo)
      dispatch({
        type: 'app/setup',
        room: { id: uid(), name: name.trim() || 'Mi aire', brand: brand === 'Otra' ? 'Split' : `Split ${brand}`, on: false, target: 24, current: 27, humidity: 55, mode: 'cool', fan: 0, swing: true, offAt: null, connected: false },
      })
    markOnboarded()
    onDone()
  }

  return (
    <motion.div className="absolute inset-0 z-[60] flex flex-col bg-paper px-6 pt-[calc(var(--st)+12px)] pb-[calc(24px+var(--sb))]" exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.35 }}>
      {/* puntos de progreso */}
      <div className="flex justify-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.span key={i} className="h-1.5 rounded-full bg-ink" animate={{ width: i === step ? 22 : 6, opacity: i === step ? 1 : 0.2 }} />
        ))}
      </div>

      <div className="relative flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            className="absolute inset-0 flex flex-col justify-center"
            initial={{ opacity: 0, x: 40, filter: 'blur(6px)' }}
            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, x: -40, filter: 'blur(6px)' }}
            transition={{ type: 'spring', stiffness: 260, damping: 30 }}
          >
            {step === 0 && (
              <div className="text-center">
                <motion.div className="mx-auto w-fit" animate={{ y: [0, -8, 0], rotate: [0, -3, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
                  <AppIcon size={120} className="drop-shadow-[0_24px_40px_rgba(37,99,235,.35)]" />
                </motion.div>
                <h1 className="mt-8 text-[44px] leading-none font-bold tracking-[-1.6px]">Frío</h1>
                <p className="mx-auto mt-3 max-w-[280px] text-[16px] leading-snug text-mute">Controlá el aire acondicionado desde el celular. Temperatura, horarios y consumo, en un toque.</p>
              </div>
            )}

            {step === 1 && (
              <div>
                <HowItWorks />
                <h2 className="mt-8 text-center text-[28px] leading-tight font-bold tracking-[-0.8px]">Cómo funciona</h2>
                <ul className="mx-auto mt-5 max-w-[300px] space-y-3.5">
                  {[
                    ['Un ESP32 al lado del aire', 'Una plaquita barata con un LED infrarrojo.'],
                    ['Imita al control remoto', 'Le manda las mismas señales que el control original.'],
                    ['Vos lo manejás desde acá', 'Por tu Wi-Fi, sin tocar el equipo.'],
                  ].map(([t, d], i) => (
                    <motion.li key={t} className="flex gap-3" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.1 }}>
                      <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[#E0EDFF] text-[12px] font-bold text-[#1D4ED8]">{i + 1}</span>
                      <span>
                        <span className="block text-[15px] font-semibold">{t}</span>
                        <span className="block text-[13.5px] text-mute">{d}</span>
                      </span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="text-[28px] leading-tight font-bold tracking-[-0.8px]">Contanos de tu aire</h2>
                <p className="mt-1.5 text-[14.5px] text-mute">Después podés agregar más desde el “+”.</p>
                <label className="mt-6 block text-[13px] font-medium text-mute" htmlFor="ob-name">
                  ¿Dónde está?
                </label>
                <input id="ob-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={24} className="mt-1.5 h-12 w-full rounded-[16px] border border-line bg-card px-4 text-[16px] outline-none focus:border-ice" />
                <p className="mt-5 text-[13px] font-medium text-mute">Marca</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {BRANDS.map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBrand(b)}
                      className={cn('rounded-full px-3.5 py-2 text-[14px] font-semibold transition-colors', brand === b ? 'text-white' : 'glass text-ink/75')}
                      style={brand === b ? { background: 'linear-gradient(160deg, #60A5FA, #2563EB)' } : undefined}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="space-y-2">
        <ShimmerButton
          style={{ ['--cta' as string]: 'linear-gradient(135deg, #7DD3FC, #2563EB)' }}
          onClick={() => (step < 2 ? go(step + 1) : finish(false))}
          disabled={step === 2 && !name.trim()}
          className="disabled:opacity-50"
        >
          {step === 0 ? 'Empezar' : step === 1 ? 'Siguiente' : 'Listo'}
        </ShimmerButton>
        <button type="button" onClick={() => (step === 0 ? finish(true) : step === 2 ? finish(true) : go(step - 1))} className="w-full py-2.5 text-[14px] font-semibold text-mute">
          {step === 1 ? 'Atrás' : 'Ver con datos de ejemplo'}
        </button>
      </div>
    </motion.div>
  )
}

/** Celular → Wi-Fi → ESP32 → infrarrojo → split, con puntitos viajando. */
function HowItWorks() {
  const nodes = [
    { el: <PhoneGlyph />, label: 'Celu' },
    { el: <IcoWifi size={28} />, label: 'Wi-Fi' },
    { el: <IcoChip size={30} />, label: 'ESP32' },
    { el: <IcoSnow size={28} />, label: 'Aire' },
  ]
  return (
    <div className="relative mx-auto flex max-w-[320px] items-center justify-between">
      <div className="absolute inset-x-6 top-[26px] h-[2px] bg-line" />
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="absolute top-[22px] size-[10px] rounded-full bg-ice shadow-[0_0_10px_#3B82F6]"
          initial={{ left: '8%', opacity: 0 }}
          animate={{ left: ['8%', '88%'], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.8, ease: 'easeInOut' }}
        />
      ))}
      {nodes.map((n, i) => (
        <motion.div key={n.label} className="relative flex flex-col items-center gap-1.5" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 18, delay: i * 0.1 }}>
          <span className="glass grid size-[54px] place-items-center rounded-[18px]">{n.el}</span>
          <span className="text-[11.5px] font-semibold text-mute">{n.label}</span>
        </motion.div>
      ))}
    </div>
  )
}

function PhoneGlyph() {
  return (
    <svg width="24" height="28" viewBox="0 0 24 28" aria-hidden>
      <rect x="3" y="1" width="18" height="26" rx="5" fill="#16181D" />
      <rect x="5" y="4" width="14" height="19" rx="2.5" fill="#7DD3FC" />
      <circle cx="12" cy="14" r="4" fill="none" stroke="#fff" strokeWidth="1.6" />
    </svg>
  )
}
