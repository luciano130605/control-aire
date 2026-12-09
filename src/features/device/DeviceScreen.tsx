import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useState } from 'react'
import { IcoBell, IcoChip, IcoRefresh, IcoThermo, IcoWifi } from '../../components/icons/Icons'
import { Item, ScreenHeader, Stagger } from '../../components/layout/Stagger'
import { ActionRow, Group, Row } from '../../components/ui/IosForm'
import { StatCard, StatCell } from '../../components/ui/StatCard'
import { Toggle } from '../../components/ui/Toggle'
import { useToast } from '../../components/ui/Toast'
import { useNow } from '../../hooks/useNow'
import { fmt1 } from '../../lib/format'
import { haptic } from '../../lib/haptics'
import { useStore } from '../../store/AppStore'
import { Household } from '../household/Household'
import { resetOnboarding } from '../onboarding/Onboarding'
import { clearState } from '../../store/persist'
import { InstallCard } from './InstallCard'
import { LearnIR } from './LearnIR'

const LATEST = '0.3.2'

export function DeviceScreen() {
  const { state, room, dispatch } = useStore()
  const toast = useToast()
  const now = useNow(1000)
  const { device } = state
  const ago = Math.max(1, Math.round((now.getTime() - device.lastSeen) / 1000))
  const level = device.rssi > -60 ? 3 : device.rssi > -72 ? 2 : 1
  const signal = level === 3 ? 'buena' : level === 2 ? 'regular' : 'débil'
  const onLearned = useCallback(() => toast('Código guardado'), [toast])
  const upToDate = device.firmware === LATEST

  return (
    <Stagger className="pb-4">
      <Item>
        <ScreenHeader title="Equipo" subtitle="Placa, conexión y configuración IR" />
      </Item>

      {/* la placa */}
      <Item>
        <div className="flex items-center gap-3.5 rounded-[24px] border border-line bg-card p-4">
          <span className="relative grid size-[52px] shrink-0 place-items-center rounded-[16px] bg-[#16181D]">
            <IcoChip size={32} />
            <span className="absolute -right-0.5 -bottom-0.5 flex size-3.5 items-center justify-center rounded-full bg-card">
              <span className="absolute size-2.5 animate-ping rounded-full bg-[#34D399] opacity-60" />
              <span className="relative size-2.5 rounded-full bg-[#34D399]" />
            </span>
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[16px] font-bold">ESP32-C3 · frio-{room.id}</div>
            <div className="truncate text-[12.5px] font-medium text-mute">
              {room.name} · {room.brand}
            </div>
          </div>
        </div>
      </Item>

      {/* resumen */}
      <Item className="mt-2.5">
        <StatCard>
          <StatCell first label="Estado" foot={`hace ${ago} s`} footColor="var(--color-mute)">
            <span className="flex items-center gap-1.5 text-[17px] font-bold text-[#15803D]">
              <span className="size-2 rounded-full bg-[#34D399]" /> Online
            </span>
          </StatCell>
          <StatCell label="Señal" foot={signal} footColor={level === 3 ? '#15803D' : '#D97706'}>
            <span className="flex items-center gap-1.5">
              <IcoWifi size={22} level={level} />
              <span className="text-[15px] font-bold tabular-nums">{device.rssi}</span>
            </span>
          </StatCell>
          <StatCell label="Firmware" foot={upToDate ? 'al día' : 'hay una nueva'} footColor={upToDate ? '#15803D' : '#6D28D9'}>
            <span className="text-[17px] font-bold tabular-nums">v{device.firmware}</span>
          </StatCell>
        </StatCard>
      </Item>

      {/* conexión */}
      <Item className="mt-6">
        <Group caption="Conexión" className="rounded-[24px] border border-line">
          <Row label="Dirección IP">
            <span className="text-[15px] text-mute tabular-nums">{device.ip}</span>
          </Row>
          <Row label="Protocolo IR">
            <span className="text-[15px] text-mute">{device.protocol} (detectado)</span>
          </Row>
          <Row
            label={
              <span className="flex items-center gap-2">
                <IcoThermo size={20} /> Sensor SHT31
              </span>
            }
          >
            <span className="text-[15px] text-mute tabular-nums">
              {fmt1(room.current)}° · {room.humidity}%
            </span>
          </Row>
          <FirmwareRow />
        </Group>
      </Item>

      {/* aprender control */}
      <Item className="mt-6">
        <h2 className="mb-1.5 px-4 text-[13px] font-medium text-mute">Control remoto</h2>
        <LearnIR onLearned={onLearned} />
      </Item>

      {/* avisos */}
      <Item className="mt-6">
        <Group caption="Avisos" footer="Te avisamos si el aire quedó prendido cuando salís de casa." className="rounded-[24px] border border-line">
          <Row
            label={
              <span className="flex items-center gap-2">
                <IcoBell size={20} /> Notificaciones
              </span>
            }
          >
            <Toggle checked={state.notifications} onChange={() => dispatch({ type: 'settings/notifications' })} label="Notificaciones" />
          </Row>
        </Group>
      </Item>

      {/* casa */}
      <Item className="mt-6">
        <Household />
      </Item>

      {/* app */}
      <Item className="mt-6">
        <h2 className="mb-1.5 px-4 text-[13px] font-medium text-mute">App</h2>
        <InstallCard />
      </Item>

      {/* pruebas */}
      <Item className="mt-6">
        <Group caption="Pruebas" className="rounded-[24px] border border-line">
          <ActionRow onClick={() => dispatch({ type: 'device/online', online: false })}>Simular corte del ESP32</ActionRow>
          <ActionRow
            onClick={() => {
              resetOnboarding()
              window.location.reload()
            }}
          >
            Ver la bienvenida de nuevo
          </ActionRow>
          <ActionRow
            danger
            onClick={() => {
              clearState()
              resetOnboarding()
              dispatch({ type: 'app/reset' })
              toast('App restablecida')
            }}
          >
            Restablecer la app
          </ActionRow>
        </Group>
      </Item>

      <Item>
        <p className="mt-6 text-center text-[12px] font-medium text-[#B0B2B7]">Frío v1.0 · React + ESP32</p>
      </Item>
    </Stagger>
  )
}

/** Actualización de firmware con progreso (simulada). */
function FirmwareRow() {
  const { state, dispatch } = useStore()
  const toast = useToast()
  const [progress, setProgress] = useState<number | null>(null)
  const latest = LATEST
  const upToDate = state.device.firmware === latest

  const update = () => {
    if (progress !== null || upToDate) return
    haptic()
    setProgress(0)
    const start = performance.now()
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 3200)
      setProgress(p)
      if (p < 1) requestAnimationFrame(tick)
      else {
        setProgress(null)
        dispatch({ type: 'device/firmware', version: latest })
        toast(`Firmware v${latest} instalado`)
      }
    }
    requestAnimationFrame(tick)
  }

  return (
    <div className="px-4 py-3">
      <div className="flex items-center gap-3.5">
        <span className="grid size-10 place-items-center rounded-[13px] bg-soft">
          <motion.span animate={progress !== null ? { rotate: 360 } : { rotate: 0 }} transition={progress !== null ? { duration: 1, repeat: Infinity, ease: 'linear' } : {}}>
            <IcoRefresh size={22} />
          </motion.span>
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[14.5px] font-semibold">Firmware</div>
          <div className="text-[12.5px] text-mute">{upToDate ? `v${state.device.firmware} · al día` : `Hay una versión nueva: v${latest}`}</div>
        </div>
        {!upToDate && (
          <motion.button whileTap={{ scale: 0.94 }} onClick={update} disabled={progress !== null} className="rounded-full bg-[#EDE7FE] px-3.5 py-2 text-[12.5px] font-bold text-[#6D28D9]">
            {progress !== null ? `${Math.round(progress * 100)}%` : 'Actualizar'}
          </motion.button>
        )}
      </div>
      <AnimatePresence>
        {progress !== null && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 6, opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mt-3 overflow-hidden rounded-full bg-soft">
            <div className="h-full rounded-full bg-gradient-to-r from-[#C4B5FD] to-[#6D28D9]" style={{ width: `${progress * 100}%` }} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

