import { motion } from 'motion/react'
import { SceneIcon } from '../../components/icons/ThemedIcons'
import { SCENES } from '../../lib/constants'
import type { Scene } from '../../lib/types'

const TINT: Record<string, string> = { sleep: '#6366F1', eco: '#22C55E', turbo: '#F59E0B', home: '#EC4899' }

export function Scenes({ onApply }: { onApply: (s: Scene) => void }) {
  return (
    <div className="no-scrollbar -mx-5 flex snap-x gap-2.5 overflow-x-auto px-5 pb-1" data-no-swipe>
      {SCENES.map((s) => (
        <motion.button
          key={s.id}
          whileTap={{ scale: 0.94 }}
          onClick={() => onApply(s)}
          className="flex w-[132px] shrink-0 snap-start flex-col items-start gap-3 rounded-[20px] border border-line p-3.5 text-left"
          style={{ background: `linear-gradient(150deg, ${TINT[s.id]}22, var(--color-card) 70%)` }}
        >
          <span className="grid size-10 place-items-center rounded-[13px] bg-raised shadow-[0_4px_12px_-6px_rgba(0,0,0,.2)]">
            <SceneIcon id={s.id} size={24} />
          </span>
          <span>
            <span className="block text-[14px] font-semibold">{s.name}</span>
            <span className="mt-0.5 block text-[11.5px] font-medium text-mute">{s.hint}</span>
          </span>
        </motion.button>
      ))}
    </div>
  )
}
