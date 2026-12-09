import { AnimatePresence, motion } from 'motion/react'
import QRCode from 'qrcode'
import { useEffect, useState } from 'react'
import { ActionRow, Group, Row, SheetBar } from '../../components/ui/IosForm'
import { Segmented } from '../../components/ui/Segmented'
import { Sheet } from '../../components/ui/Sheet'
import { ShimmerButton } from '../../components/ui/ShimmerButton'
import { useToast } from '../../components/ui/Toast'
import { siteUrl } from '../../hooks/useInstall'
import { uid } from '../../lib/format'
import { haptic } from '../../lib/haptics'
import type { Member } from '../../lib/types'
import { ApiError, cloud, cloudEnabled, INVITE_PARAM } from '../../lib/cloud'
import { useStore } from '../../store/AppStore'
import { useSession } from './CloudSync'

const ROLE_LABEL: Record<Member['role'], string> = { owner: 'Dueño', control: 'Puede controlar', view: 'Solo ver' }
const AVATAR = ['#60A5FA', '#F472B6', '#34D399', '#FBBF24', '#A78BFA', '#FB923C']

function Avatar({ m, i }: { m: Member; i: number }) {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-full text-[14px] font-bold text-white" style={{ background: `linear-gradient(150deg, ${AVATAR[i % AVATAR.length]}, ${AVATAR[(i + 1) % AVATAR.length]})`, opacity: m.pending ? 0.55 : 1 }}>
      {m.name.slice(0, 1).toUpperCase()}
    </span>
  )
}

/** Sección "Casa": quién puede usar los aires, invitar y cambiar permisos. */
export function Household() {
  const { state, dispatch } = useStore()
  const session = useSession()
  const toast = useToast()
  const [invite, setInvite] = useState(false)
  const [editing, setEditing] = useState<Member | null>(null)
  const isOwner = !session || session.role === 'owner'
  const live = Boolean(session)

  const footer = !live
    ? 'Las personas que invites controlan los mismos aires desde su celu.'
    : isOwner
      ? 'Casa compartida: los cambios se ven al instante en todos los celus.'
      : session!.role === 'view'
        ? 'Estás en una casa compartida con permiso para ver.'
        : 'Estás en una casa compartida: lo que cambies lo ven todos.'

  return (
    <>
      <Group caption="Casa" footer={footer} className="rounded-[24px] border border-line">
        <AnimatePresence initial={false}>
          {state.members.map((m, i) => {
            const me = live ? m.id === session!.memberId : m.role === 'owner'
            return (
              <motion.button
                key={m.id}
                type="button"
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                disabled={m.role === 'owner' || !isOwner}
                onClick={() => setEditing(m)}
                className="block w-full text-left"
              >
                <Row
                  label={
                    <span className="flex items-center gap-3">
                      <Avatar m={m} i={i} />
                      <span>
                        <span className="block text-[15.5px]">
                          {m.name}
                          {me && live && <span className="text-mute"> (vos)</span>}
                        </span>
                        {m.pending && <span className="block text-[12px] font-medium text-[#B45309]">Invitación enviada</span>}
                      </span>
                    </span>
                  }
                >
                  <span className="text-[14px] text-mute">{ROLE_LABEL[m.role]}</span>
                </Row>
              </motion.button>
            )
          })}
        </AnimatePresence>
        {isOwner && (
          <ActionRow
            onClick={() => {
              haptic()
              setInvite(true)
            }}
          >
            + Invitar a alguien
          </ActionRow>
        )}
        {live && !isOwner && (
          <ActionRow
            danger
            onClick={() => {
              haptic(14)
              cloud.leave()
              dispatch({ type: 'app/reset' })
              toast('Saliste de la casa')
            }}
          >
            Salir de esta casa
          </ActionRow>
        )}
      </Group>
      <InviteSheet open={invite} onClose={() => setInvite(false)} />
      <MemberSheet member={editing} onClose={() => setEditing(null)} />
    </>
  )
}

function InviteSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Invitar" bare>
      {open && (cloudEnabled() ? <CloudInviteForm onClose={onClose} /> : <InviteForm onClose={onClose} />)}
    </Sheet>
  )
}

/** QR + código + botón de compartir. */
function InviteCard({ code, svg }: { code: string; svg: string }) {
  return (
    <Group>
      <div className="flex flex-col items-center px-4 pt-5 pb-4">
        <div className="rounded-[20px] bg-white p-3 shadow-[0_10px_30px_-14px_rgba(0,0,0,.3)]">
          <div className="size-[150px] [&>svg]:size-full" dangerouslySetInnerHTML={{ __html: svg }} />
        </div>
        <p className="mt-3 text-[13px] text-mute">Que lo escanee con la cámara, o mandale el link</p>
        <p className="mt-1 font-mono text-[15px] font-bold tracking-[0.2em]">{code}</p>
      </div>
    </Group>
  )
}

const inviteLink = (code: string) => `${siteUrl()}/?${INVITE_PARAM}=${code}`
const useQr = (text: string) => {
  const [svg, setSvg] = useState('')
  useEffect(() => {
    if (!text) return setSvg('')
    QRCode.toString(text, { type: 'svg', margin: 0, color: { dark: '#16181D', light: '#0000' } }).then(setSvg, () => setSvg(''))
  }, [text])
  return svg
}

async function shareInvite(link: string, name: string, toast: (t: string) => void) {
  const data = { title: 'Frío — te invitaron a una casa', text: `${name ? `${name}, t` : 'T'}e invito a controlar los aires de casa con Frío.`, url: link }
  try {
    if (navigator.share) await navigator.share(data)
    else {
      await navigator.clipboard.writeText(link)
      toast('Link de invitación copiado')
    }
  } catch {
    /* cerró el menú de compartir */
  }
}

/** Invitación real: crea la casa en el servidor (la primera vez) y un código de un solo uso. */
function CloudInviteForm({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = useStore()
  const session = useSession()
  const toast = useToast()
  const [name, setName] = useState('')
  const [myName, setMyName] = useState('')
  const [role, setRole] = useState<Exclude<Member['role'], 'owner'>>('control')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const link = code ? inviteLink(code) : ''
  const svg = useQr(link)

  const create = async () => {
    if (!session && !myName.trim()) return setError('Poné tu nombre para crear la casa')
    haptic(15)
    setBusy(true)
    setError('')
    try {
      if (!session) await cloud.createHome(myName.trim(), state)
      const inv = await cloud.invite(name.trim(), role)
      setCode(inv.code)
      dispatch({ type: 'member/set', members: await cloud.members() })
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo crear la invitación')
    } finally {
      setBusy(false)
    }
  }

  if (code)
    return (
      <>
        <SheetBar title="Invitar" action="Listo" onAction={onClose} />
        <div className="space-y-5 pb-1">
          <InviteCard code={code} svg={svg} />
          <ShimmerButton style={{ ['--cta' as string]: 'linear-gradient(135deg, #7DD3FC, #2563EB)' }} onClick={() => shareInvite(link, name.trim(), toast)}>
            Compartir invitación
          </ShimmerButton>
          <p className="px-4 text-center text-[11.5px] leading-snug text-mute">El código sirve una sola vez y vence en 7 días.</p>
        </div>
      </>
    )

  return (
    <>
      <SheetBar title="Invitar" onCancel={onClose} />
      <div className="space-y-5 pb-1">
        {!session && (
          <Group footer="Es la primera invitación: tu casa se va a guardar en la nube para compartirla.">
            <Row label="Tu nombre">
              <input value={myName} onChange={(e) => setMyName(e.target.value)} maxLength={24} placeholder="Ej: Luciano" className="w-[170px] bg-transparent text-right text-[16px] outline-none placeholder:text-mute/50" />
            </Row>
          </Group>
        )}
        <Group>
          <Row label="A quién">
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={24} placeholder="Ej: Sofi" className="w-[170px] bg-transparent text-right text-[16px] outline-none placeholder:text-mute/50" />
          </Row>
          <Row label="Permiso" stacked>
            <Segmented
              size="sm"
              value={role}
              onChange={setRole}
              options={[
                { value: 'control', label: 'Puede controlar' },
                { value: 'view', label: 'Solo ver' },
              ]}
            />
          </Row>
        </Group>
        {error && <p className="px-4 text-center text-[13px] font-medium text-[#DC2626]">{error}</p>}
        <ShimmerButton style={{ ['--cta' as string]: 'linear-gradient(135deg, #7DD3FC, #2563EB)' }} onClick={create} disabled={busy}>
          {busy ? 'Creando…' : 'Crear invitación'}
        </ShimmerButton>
      </div>
    </>
  )
}

/** Modo demo (sin servidor): la invitación queda solo en este celu. */
function InviteForm({ onClose }: { onClose: () => void }) {
  const { dispatch } = useStore()
  const toast = useToast()
  const [name, setName] = useState('')
  const [role, setRole] = useState<Member['role']>('control')
  const [code] = useState(() => uid().toUpperCase().slice(0, 6))
  const link = inviteLink(code)
  const svg = useQr(link)

  const send = async () => {
    haptic(15)
    dispatch({ type: 'member/add', member: { id: uid(), name: name.trim() || 'Invitado', role, pending: true } })
    await shareInvite(link, name.trim(), toast)
    onClose()
  }

  return (
    <>
      <SheetBar title="Invitar" onCancel={onClose} />
      <div className="space-y-5 pb-1">
        <InviteCard code={code} svg={svg} />
        <Group>
          <Row label="Nombre">
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={24} placeholder="Ej: Sofi" className="w-[170px] bg-transparent text-right text-[16px] outline-none placeholder:text-mute/50" />
          </Row>
          <Row label="Permiso" stacked>
            <Segmented
              size="sm"
              value={role}
              onChange={setRole}
              options={[
                { value: 'control', label: 'Puede controlar' },
                { value: 'view', label: 'Solo ver' },
              ]}
            />
          </Row>
        </Group>
        <ShimmerButton style={{ ['--cta' as string]: 'linear-gradient(135deg, #7DD3FC, #2563EB)' }} onClick={send}>
          Compartir invitación
        </ShimmerButton>
        <p className="px-4 text-center text-[11.5px] leading-snug text-mute">Demo: para que la invitación funcione entre celulares hace falta configurar el servidor (VITE_API_URL).</p>
      </div>
    </>
  )
}

function MemberSheet({ member, onClose }: { member: Member | null; onClose: () => void }) {
  const { dispatch } = useStore()
  const session = useSession()
  const toast = useToast()

  const refresh = async () => dispatch({ type: 'member/set', members: await cloud.members() })
  const setRole = async (m: Member, role: Exclude<Member['role'], 'owner'>) => {
    if (!session) {
      dispatch({ type: 'member/role', id: m.id, role })
      return toast('Permiso actualizado')
    }
    dispatch({ type: 'member/role', id: m.id, role }) // se ve al instante
    try {
      if (!m.pending) await cloud.setRole(m.id, role)
      toast('Permiso actualizado')
    } catch {
      toast('No se pudo cambiar el permiso')
    }
    void refresh().catch(() => {})
  }
  const remove = async (m: Member) => {
    dispatch({ type: 'member/remove', id: m.id })
    if (session) {
      try {
        if (m.pending) await cloud.cancelInvite(m.id.replace(/^inv:/, ''))
        else await cloud.remove(m.id)
      } catch {
        toast('No se pudo quitar')
        return void refresh().catch(() => {})
      }
    }
    toast(m.pending ? 'Invitación cancelada' : `${m.name} ya no tiene acceso`)
  }
  return (
    <Sheet open={Boolean(member)} onClose={onClose} title={member?.name ?? ''} bare>
      {member && (
        <>
          <SheetBar title={member.name} action="Listo" onAction={onClose} />
          <div className="space-y-5 pb-1">
            <Group caption="Permiso">
              <Row label="Puede" stacked>
                <Segmented
                  size="sm"
                  value={member.role}
                  onChange={(role) => void setRole(member, role as Exclude<Member['role'], 'owner'>)}
                  options={[
                    { value: 'control', label: 'Controlar' },
                    { value: 'view', label: 'Solo ver' },
                  ]}
                />
              </Row>
            </Group>
            <Group>
              <ActionRow
                danger
                onClick={() => {
                  haptic(14)
                  void remove(member)
                  onClose()
                }}
              >
                {member.pending ? 'Cancelar invitación' : 'Quitar de la casa'}
              </ActionRow>
            </Group>
          </div>
        </>
      )}
    </Sheet>
  )
}
