/** Atajos para mostrar el ícono de un modo o de una escena por su clave. */
import type { Mode } from '../../lib/types'
import { MODE_ICON, SCENE_ICON } from './Icons'

export function ModeIcon({ mode, size = 24 }: { mode: Mode; size?: number }) {
  const Icon = MODE_ICON[mode]
  return <Icon size={size} />
}

export function SceneIcon({ id, size = 24 }: { id: string; size?: number }) {
  const Icon = SCENE_ICON[id]
  return Icon ? <Icon size={size} /> : null
}
