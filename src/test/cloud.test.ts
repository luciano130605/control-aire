import { describe, expect, it } from 'vitest'
import { applyShared, toMembers, toShared } from '../lib/cloud'
import { initialState } from '../store/initial'

describe('casa compartida', () => {
  it('no comparte las lecturas del sensor', () => {
    const shared = toShared(initialState)
    for (const r of shared.rooms) {
      expect(r).not.toHaveProperty('current')
      expect(r).not.toHaveProperty('humidity')
    }
    expect(shared).not.toHaveProperty('members')
    expect(shared).not.toHaveProperty('activeRoomId')
  })

  it('aplicar lo propio no cambia nada (no hay eco)', () => {
    const shared = toShared(initialState)
    const back = applyShared(initialState, shared)
    expect(JSON.stringify(toShared(back))).toBe(JSON.stringify(shared))
    expect(back.rooms[0]!.current).toBe(initialState.rooms[0]!.current)
  })

  it('toma los cambios de otro celu y mantiene las lecturas locales', () => {
    const shared = toShared(initialState)
    shared.rooms[0] = { ...shared.rooms[0]!, target: 19 }
    shared.tariff = { ...shared.tariff, kwhPrice: 300 }
    const s = applyShared(initialState, shared)
    expect(s.rooms[0]!.target).toBe(19)
    expect(s.rooms[0]!.current).toBe(initialState.rooms[0]!.current)
    expect(s.tariff.kwhPrice).toBe(300)
  })

  it('si borraron el aire que estabas viendo, pasa al primero', () => {
    const shared = toShared(initialState)
    const s = applyShared({ ...initialState, activeRoomId: 'no-existe' }, { ...shared, rooms: shared.rooms.slice(1) })
    expect(s.activeRoomId).toBe(shared.rooms[1]!.id)
  })

  it('muestra las invitaciones pendientes como miembros', () => {
    const m = toMembers([{ id: 'a', name: 'Lu', role: 'owner' }], [{ code: 'ABC123', name: '', role: 'view', expiresAt: 0 }])
    expect(m).toEqual([
      { id: 'a', name: 'Lu', role: 'owner' },
      { id: 'inv:ABC123', name: 'Invitado', role: 'view', pending: true },
    ])
  })
})
