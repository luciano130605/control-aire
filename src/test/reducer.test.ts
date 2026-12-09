import { describe, expect, it } from 'vitest'
import { TEMP_MAX, TEMP_MIN } from '../lib/constants'
import { initialState } from '../store/initial'
import { reducer } from '../store/reducer'

const active = (s = initialState) => s.rooms.find((r) => r.id === s.activeRoomId)!

describe('reducer', () => {
  it('sube y baja la temperatura sin pasarse de los límites', () => {
    let s = reducer(initialState, { type: 'room/temp', value: 99 })
    expect(active(s).target).toBe(TEMP_MAX)
    s = reducer(s, { type: 'room/temp', value: -5 })
    expect(active(s).target).toBe(TEMP_MIN)
    s = reducer(s, { type: 'room/step', delta: 1 })
    expect(active(s).target).toBe(TEMP_MIN + 1)
  })

  it('prende y apaga el aire activo', () => {
    const before = active().on
    expect(active(reducer(initialState, { type: 'room/toggle' })).on).toBe(!before)
  })

  it('agrega, edita y borra horarios', () => {
    const sched = { ...initialState.schedules[0]!, id: 'nuevo', time: '07:15' }
    let s = reducer(initialState, { type: 'schedule/add', schedule: sched })
    expect(s.schedules.some((x) => x.id === 'nuevo')).toBe(true)
    s = reducer(s, { type: 'schedule/toggle', id: 'nuevo' })
    expect(s.schedules.find((x) => x.id === 'nuevo')!.enabled).toBe(!sched.enabled)
    s = reducer(s, { type: 'schedule/remove', id: 'nuevo' })
    expect(s.schedules.some((x) => x.id === 'nuevo')).toBe(false)
  })

  it('cambia la tarifa', () => {
    const s = reducer(initialState, { type: 'tariff/set', tariff: { kwhPrice: 200 } })
    expect(s.tariff).toEqual({ ...initialState.tariff, kwhPrice: 200 })
  })

  it('maneja los miembros', () => {
    let s = reducer(initialState, { type: 'member/add', member: { id: 'm2', name: 'Sofi', role: 'control' } })
    s = reducer(s, { type: 'member/role', id: 'm2', role: 'view' })
    expect(s.members.find((m) => m.id === 'm2')!.role).toBe('view')
    s = reducer(s, { type: 'member/remove', id: 'm2' })
    expect(s.members).toHaveLength(initialState.members.length)
    // una lista vacía del servidor no borra a nadie
    expect(reducer(s, { type: 'member/set', members: [] }).members).toBe(s.members)
  })

  it('aplica lecturas del ESP32', () => {
    const id = initialState.rooms[0]!.id
    const s = reducer(initialState, { type: 'room/reading', id, temp: 21.3, hum: 40 })
    expect(s.rooms[0]!.current).toBe(21.3)
    expect(s.rooms[0]!.humidity).toBe(40)
  })

  it('el termostato pausa el compresor al llegar al objetivo', () => {
    let s = reducer(initialState, { type: 'room/patch', patch: { on: true, mode: 'cool', smart: true, target: 24, current: 23.4, compressor: true } })
    s = reducer(s, { type: 'sim/tick', now: Date.now() })
    expect(active(s).compressor).toBe(false)
  })

  it('reinicia todo', () => {
    const s = reducer(reducer(initialState, { type: 'tariff/set', tariff: { kwhPrice: 1 } }), { type: 'app/reset' })
    expect(s.tariff).toEqual(initialState.tariff)
  })
})
