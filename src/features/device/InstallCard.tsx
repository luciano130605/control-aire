import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { AppIcon } from '../../components/icons/AppIcon'
import { Card } from '../../components/ui/Card'
import { ShimmerButton } from '../../components/ui/ShimmerButton'
import { useToast } from '../../components/ui/Toast'
import { siteUrl, useInstall } from '../../hooks/useInstall'
import { haptic } from '../../lib/haptics'

/** Instalar la app en el celu y compartir el link. */
export function InstallCard() {
  const { standalone, canPrompt, isIOS, install } = useInstall()
  const toast = useToast()
  const [steps, setSteps] = useState(false)

  const share = async () => {
    haptic()
    const url = siteUrl()
    const data = { title: 'Frío — control del aire', text: 'Controlá el aire desde el celular', url }
    try {
      if (navigator.share) {
        await navigator.share(data)
        return
      }
    } catch {
      return // el usuario cerró el menú de compartir
    }
    try {
      await navigator.clipboard.writeText(url)
      toast('Link copiado')
    } catch {
      toast(url)
    }
  }

  return (
    <Card className="overflow-hidden rounded-[24px]">
      <div className="flex items-center gap-3.5">
        <AppIcon size={52} className="shrink-0 drop-shadow-[0_6px_12px_rgba(37,99,235,.3)]" />
        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-semibold">{standalone ? 'App instalada' : 'Instalá Frío'}</div>
          <p className="text-[12.5px] leading-snug text-mute">
            {standalone ? 'Ya la estás usando como app. Compartila con quien quieras.' : 'Tenela en la pantalla de inicio, a pantalla completa y sin barra del navegador.'}
          </p>
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        {!standalone && (
          <ShimmerButton
            className="h-[48px] flex-1 rounded-[16px] text-[14.5px]"
            onClick={async () => {
              haptic()
              if (canPrompt) {
                if (await install()) toast('¡Instalada!')
              } else setSteps((v) => !v)
            }}
          >
            {canPrompt ? 'Instalar app' : 'Cómo instalarla'}
          </ShimmerButton>
        )}
        <motion.button whileTap={{ scale: 0.95 }} onClick={share} className="h-[48px] flex-1 rounded-[16px] border border-line bg-soft text-[14.5px] font-semibold">
          Compartir link
        </motion.button>
      </div>

      <AnimatePresence initial={false}>
        {steps && !standalone && (
          <motion.ol
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-3 space-y-2 overflow-hidden text-[13px] leading-snug"
          >
            {(isIOS
              ? ['Abrí el link en Safari.', 'Tocá Compartir (el cuadrado con la flecha hacia arriba).', 'Elegí “Agregar a inicio” y después “Agregar”.']
              : ['Abrí el link en Chrome.', 'Tocá el menú ⋮ de arriba a la derecha.', 'Elegí “Instalar app” o “Agregar a pantalla de inicio”.']
            ).map((t, i) => (
              <li key={t} className="flex gap-2.5">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-strong text-[11px] font-bold text-on-strong">{i + 1}</span>
                <span className="pt-px">{t}</span>
              </li>
            ))}
          </motion.ol>
        )}
      </AnimatePresence>
    </Card>
  )
}
