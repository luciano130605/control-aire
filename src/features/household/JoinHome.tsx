import { useState } from 'react'
import { AppIcon } from '../../components/icons/AppIcon'
import { Group, Row, SheetBar } from '../../components/ui/IosForm'
import { Sheet } from '../../components/ui/Sheet'
import { ShimmerButton } from '../../components/ui/ShimmerButton'
import { useToast } from '../../components/ui/Toast'
import { ApiError, clearInviteCode, cloud, cloudEnabled, getSession } from '../../lib/cloud'
import { haptic } from '../../lib/haptics'
import { useStore } from '../../store/AppStore'
import { markOnboarded } from '../onboarding/Onboarding'

const ROLE_TEXT = { control: 'Vas a poder prender, apagar y programar los aires.', view: 'Vas a poder ver cómo están los aires.' }

/** Se abre cuando entrás con un link ?invitacion=CODIGO */
export function JoinHome({ code, onDone }: { code: string; onDone: (joined: boolean) => void }) {
  const { dispatch } = useStore()
  const toast = useToast()
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const alreadyIn = Boolean(getSession())

  const close = (joined: boolean) => {
    clearInviteCode()
    onDone(joined)
  }

  const join = async () => {
    if (!name.trim()) return setError('Poné tu nombre así saben quién sos')
    haptic(15)
    setBusy(true)
    setError('')
    try {
      const r = await cloud.accept(code, name.trim())
      if (r.state) dispatch({ type: 'sync/apply', shared: r.state })
      markOnboarded()
      toast(r.member.role === 'view' ? 'Entraste a la casa (solo ver)' : 'Entraste a la casa')
      close(true)
    } catch (e) {
      setError(e instanceof ApiError && e.status === 404 ? 'La invitación no existe, ya se usó o venció. Pedí una nueva.' : e instanceof ApiError ? e.message : 'No se pudo entrar')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Sheet open onClose={() => close(false)} title="Invitación" bare>
      <SheetBar title="Invitación" onCancel={() => close(false)} />
      <div className="space-y-5 pb-1">
        <div className="flex flex-col items-center px-4 pt-2 text-center">
          <AppIcon size={64} className="drop-shadow-[0_12px_20px_rgba(37,99,235,.35)]" />
          <h2 className="mt-4 text-[22px] font-bold tracking-tight">Te invitaron a una casa</h2>
          <p className="mt-1.5 max-w-[280px] text-[14px] leading-snug text-mute">Vas a controlar los mismos aires que quien te invitó, desde tu celu.</p>
          <p className="mt-3 rounded-full bg-black/5 px-3 py-1 font-mono text-[13px] font-bold tracking-[0.2em]">{code}</p>
        </div>

        {cloudEnabled() ? (
          <>
            <Group footer={alreadyIn ? 'Ya estás en otra casa: al entrar, esta la reemplaza en este celu.' : ROLE_TEXT.control}>
              <Row label="Tu nombre">
                <input
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && join()}
                  maxLength={24}
                  placeholder="Ej: Sofi"
                  className="w-[170px] bg-transparent text-right text-[16px] outline-none placeholder:text-mute/50"
                />
              </Row>
            </Group>
            {error && <p className="px-4 text-center text-[13px] font-medium text-[#DC2626]">{error}</p>}
            <ShimmerButton style={{ ['--cta' as string]: 'linear-gradient(135deg, #7DD3FC, #2563EB)' }} onClick={join} disabled={busy}>
              {busy ? 'Entrando…' : 'Entrar a la casa'}
            </ShimmerButton>
          </>
        ) : (
          <p className="px-4 text-center text-[13px] text-mute">Esta versión de Frío no está conectada a un servidor, así que no puede abrir invitaciones.</p>
        )}
      </div>
    </Sheet>
  )
}
