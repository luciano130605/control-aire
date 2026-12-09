import { useSyncExternalStore } from 'react'

/** Evento que Chrome/Edge/Android disparan cuando la app se puede instalar. */
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let deferred: InstallPromptEvent | null = null
let installed = false
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((l) => l())

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault() // lo mostramos nosotros con nuestro botón
    deferred = e as InstallPromptEvent
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    installed = true
    notify()
  })
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
const snapshot = () => `${Boolean(deferred)}|${installed}`

export function useInstall() {
  useSyncExternalStore(subscribe, snapshot, snapshot)
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''
  const standalone =
    installed ||
    (typeof window !== 'undefined' && window.matchMedia?.('(display-mode: standalone)').matches) ||
    (typeof navigator !== 'undefined' && (navigator as Navigator & { standalone?: boolean }).standalone === true)

  return {
    /** ya está instalada / abierta como app */
    standalone,
    /** el navegador ofrece instalar con un toque (Android, Chrome, Edge) */
    canPrompt: Boolean(deferred),
    /** iPhone/iPad: se instala desde Compartir → Agregar a inicio */
    isIOS: /iphone|ipad|ipod/i.test(ua),
    async install() {
      if (!deferred) return false
      await deferred.prompt()
      const { outcome } = await deferred.userChoice
      deferred = null
      notify()
      return outcome === 'accepted'
    },
  }
}

/** Link público de la app (definido en .env), o la dirección actual. */
export const siteUrl = () => (import.meta.env.VITE_SITE_URL as string | undefined) || window.location.origin
