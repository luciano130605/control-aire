import { AnimatePresence, motion, type PanInfo } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { ControlScreen } from '../../features/control/ControlScreen'
import { DeviceScreen } from '../../features/device/DeviceScreen'
import { ScheduleScreen } from '../../features/schedule/ScheduleScreen'
import { UsageScreen } from '../../features/usage/UsageScreen'
import type { TabId } from '../../lib/types'
import { Onboarding, isOnboarded } from '../../features/onboarding/Onboarding'
import { CloudSync } from '../../features/household/CloudSync'
import { JoinHome } from '../../features/household/JoinHome'
import { readInviteCode } from '../../lib/cloud'
import { useStore } from '../../store/AppStore'
import { clearState } from '../../store/persist'
import { ErrorBoundary } from './ErrorBoundary'
import { Skeleton } from './Skeleton'
import { StatusBanner } from './StatusBanner'
import { TABS, TabBar } from './TabBar'

const ORDER = TABS.map((t) => t.id)

/** Navegación entre pantallas con transición direccional y gesto de deslizar. */
export function Screens() {
  const [[tab, dir], setTab] = useState<[TabId, number]>(['control', 0])
  const { dispatch } = useStore()
  const [ready, setReady] = useState(false)
  const [invite, setInvite] = useState(readInviteCode)
  // si entrás con un link de invitación, primero se resuelve eso; la bienvenida queda para después
  const [onboarding, setOnboarding] = useState(() => !isOnboarded() && !readInviteCode())

  // breve conexión inicial con el ESP32 (en la versión real: esperar el primer mensaje del WebSocket)
  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 900)
    return () => window.clearTimeout(t)
  }, [])

  const go = useCallback(
    (next: TabId) => setTab(([cur]) => [next, ORDER.indexOf(next) > ORDER.indexOf(cur) ? 1 : -1]),
    [],
  )

  const onPanEnd = (e: PointerEvent, info: PanInfo) => {
    if ((e.target as HTMLElement).closest('[data-no-swipe]')) return
    const { x, y } = info.offset
    if (Math.abs(x) < 70 || Math.abs(x) < Math.abs(y) * 1.6) return
    const next = ORDER[ORDER.indexOf(tab) + (x < 0 ? 1 : -1)]
    if (next) go(next)
  }

  if (!ready) return <Skeleton />

  return (
    <ErrorBoundary
      onReset={() => {
        clearState()
        dispatch({ type: 'app/reset' })
      }}
    >
      <motion.div className="absolute inset-0 touch-pan-y" onPanEnd={onPanEnd}>
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.main
            key={tab}
            custom={dir}
            variants={{
              enter: (d: number) => ({ x: d * 48, opacity: 0, filter: 'blur(3px)' }),
              center: { x: 0, opacity: 1, filter: 'blur(0px)' },
              exit: (d: number) => ({ x: d * -48, opacity: 0, filter: 'blur(3px)' }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            className="no-scrollbar absolute inset-0 overflow-y-auto overscroll-contain px-5 pt-[var(--st)] pb-[calc(92px+var(--sb))]"
          >
            {tab === 'control' && <ControlScreen onOpenDevice={() => go('device')} />}
            {tab === 'schedule' && <ScheduleScreen />}
            {tab === 'usage' && <UsageScreen />}
            {tab === 'device' && <DeviceScreen />}
          </motion.main>
        </AnimatePresence>
      </motion.div>
      <TabBar value={tab} onChange={go} />
      <StatusBanner />
      <CloudSync />
      <AnimatePresence>{onboarding && <Onboarding key="ob" onDone={() => setOnboarding(false)} />}</AnimatePresence>
      {invite && (
        <JoinHome
          code={invite}
          onDone={(joined) => {
            setInvite(null)
            if (!joined && !isOnboarded()) setOnboarding(true)
          }}
        />
      )}
    </ErrorBoundary>
  )
}
