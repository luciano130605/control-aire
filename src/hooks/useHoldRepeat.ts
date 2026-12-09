import { useCallback, useEffect, useRef, type PointerEvent, type MouseEvent } from 'react'

/**
 * Mantener apretado para repetir: un paso al tocar y, si se mantiene,
 * pasos cada vez más rápidos. `onEnd` se llama al soltar.
 */
export function useHoldRepeat(onStep: () => void, onEnd?: () => void) {
  const timer = useRef<number | undefined>(undefined)
  const active = useRef(false)
  const step = useRef(onStep)
  const end = useRef(onEnd)
  step.current = onStep
  end.current = onEnd

  const stop = useCallback(() => {
    window.clearTimeout(timer.current)
    if (active.current) {
      active.current = false
      end.current?.()
    }
  }, [])

  useEffect(() => stop, [stop])

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return
    active.current = true
    step.current()
    let n = 0
    const loop = () => {
      step.current()
      n++
      timer.current = window.setTimeout(loop, Math.max(55, 170 * 0.86 ** n))
    }
    timer.current = window.setTimeout(loop, 380)
  }

  // teclado (Enter / espacio): un paso por pulsación
  const onClick = (e: MouseEvent) => {
    if (e.detail === 0) {
      step.current()
      end.current?.()
    }
  }

  return { onPointerDown, onPointerUp: stop, onPointerLeave: stop, onPointerCancel: stop, onClick }
}
