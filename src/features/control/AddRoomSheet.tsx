import { useState } from 'react'
import { ActionRow, Group, Row, SheetBar } from '../../components/ui/IosForm'
import { Sheet } from '../../components/ui/Sheet'
import { cn } from '../../lib/cn'
import { uid } from '../../lib/format'
import { haptic } from '../../lib/haptics'
import type { Room } from '../../lib/types'

const NAMES = ['Cocina', 'Oficina', 'Cuarto de invitados', 'Comedor']
const BRANDS = ['LG', 'BGH', 'Samsung', 'Surrey', 'Philco', 'Midea', 'Otra']
const brandOf = (r?: Room) => (r ? r.brand.replace(/^Split\s*/, '') || 'Otra' : 'LG')

interface Props {
  open: boolean
  /** ambiente a editar; si es null se agrega uno nuevo */
  editing?: Room | null
  taken: string[]
  onClose: () => void
  onSave: (r: Room) => void
  onDelete?: (r: Room) => void
}

/** Agregar o editar un aire: nombre del ambiente y marca del equipo. */
export function AddRoomSheet({ open, editing = null, ...rest }: Props) {
  return (
    <Sheet open={open} onClose={rest.onClose} title={editing ? 'Editar aire' : 'Agregar aire'} bare>
      {open && <Form key={editing?.id ?? 'new'} editing={editing} {...rest} />}
    </Sheet>
  )
}

function Form({ editing, taken, onClose, onSave, onDelete }: Omit<Props, 'open'>) {
  const [name, setName] = useState(editing?.name ?? '')
  const [brand, setBrand] = useState(brandOf(editing ?? undefined))
  const clean = name.trim()
  const others = taken.filter((t) => t !== editing?.name)
  const dup = others.some((t) => t.toLowerCase() === clean.toLowerCase())
  const ok = Boolean(clean) && !dup

  const save = () => {
    if (!ok) return
    haptic(15)
    const b = brand === 'Otra' ? 'Split' : `Split ${brand}`
    onSave(
      editing
        ? { ...editing, name: clean, brand: b }
        : { id: uid(), name: clean, brand: b, on: false, target: 24, current: 27, humidity: 55, mode: 'cool', fan: 0, swing: true, offAt: null, connected: false },
    )
  }

  return (
    <>
      <SheetBar title={editing ? 'Editar aire' : 'Agregar aire'} onCancel={onClose} action={editing ? 'Guardar' : 'Agregar'} onAction={save} actionDisabled={!ok} />
      <div className="space-y-5 pb-1">
        <Group caption="Ambiente" footer={dup ? <span className="text-[#E11D48]">Ya tenés un ambiente con ese nombre.</span> : undefined}>
          <Row label="Nombre">
            <input
              autoFocus={!editing}
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={24}
              placeholder="Ej: Cocina"
              className="w-[180px] bg-transparent text-right text-[16px] outline-none placeholder:text-mute/50"
            />
          </Row>
          {!editing && (
            <div className="flex flex-wrap gap-2 px-4 pt-1 pb-3.5">
              {NAMES.filter((n) => !taken.includes(n)).map((n) => (
                <Chip key={n} on={clean === n} onClick={() => setName(n)}>
                  {n}
                </Chip>
              ))}
            </div>
          )}
        </Group>

        <Group caption="Marca del aire" footer='Sirve para usar el protocolo infrarrojo correcto. Si no está, elegí "Otra" y el ESP32 lo aprende de tu control.'>
          <div className="flex flex-wrap gap-2 p-3.5">
            {BRANDS.map((b) => (
              <Chip key={b} on={brand === b} onClick={() => setBrand(b)}>
                {b}
              </Chip>
            ))}
          </div>
        </Group>

        {editing && onDelete && (
          <Group>
            <ActionRow danger onClick={() => onDelete(editing)}>
              Eliminar {editing.name}
            </ActionRow>
          </Group>
        )}
      </div>
    </>
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn('rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold transition-colors', on ? 'text-white' : 'bg-soft text-ink/75')}
      style={on ? { background: 'linear-gradient(160deg, #60A5FA, #2563EB)' } : undefined}
    >
      {children}
    </button>
  )
}
