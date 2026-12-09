/** Vibración corta en Android (iOS Safari no la soporta y se ignora). */
export function haptic(ms = 8) {
  try {
    navigator.vibrate?.(ms)
  } catch {
    /* el navegador no lo permite */
  }
}
