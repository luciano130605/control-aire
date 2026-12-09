import { MotionConfig } from 'motion/react'
import { PhoneShell } from './components/layout/PhoneShell'
import { Screens } from './components/layout/Screens'
import { ToastProvider } from './components/ui/Toast'
import { AppStoreProvider } from './store/AppStore'

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppStoreProvider>
        <PhoneShell>
          <ToastProvider>
            <Screens />
          </ToastProvider>
        </PhoneShell>
      </AppStoreProvider>
    </MotionConfig>
  )
}
