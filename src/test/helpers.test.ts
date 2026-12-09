import { describe, expect, it } from 'vitest'
import { daysLabel } from '../lib/days'
import { dayKey, duration, fmt1, shiftTime } from '../lib/format'
import { nextRun } from '../lib/schedule'
import type { Schedule } from '../lib/types'

const all = [true, true, true, true, true, true, true] as Schedule['days']
const sched = (p: Partial<Schedule>): Schedule => ({ id: 'x', roomId: 'r', time: '08:00', action: 'on', mode: 'cool', temp: 24, days: all, enabled: true, ...p })

describe('formato', () => {
  it('usa coma decimal', () => expect(fmt1(23.25)).toMatch(/^23,[23]$/))
  it('corre horas pasando la medianoche', () => {
    expect(shiftTime('23:50', 20)).toBe('00:10')
    expect(shiftTime('00:10', -20)).toBe('23:50')
  })
  it('escribe duraciones', () => {
    expect(duration(45 * 60000)).toBe('45 min')
    expect(duration(90 * 60000)).toBe('1 h 30 min')
  })
})

describe('días', () => {
  it('nombra los grupos comunes', () => {
    expect(daysLabel(all)).toBe('Todos los días')
    expect(daysLabel([true, true, true, true, true, false, false])).toBe('Lunes a viernes')
    expect(daysLabel([false, false, false, false, false, true, true])).toBe('Fines de semana')
    expect(daysLabel([false, false, true, false, false, false, false])).toBe('Cada miércoles')
  })
})

describe('próximo horario', () => {
  const now = new Date(2026, 11, 9, 10, 0) // miércoles 10:00
  it('elige el más cercano', () => {
    const r = nextRun([sched({ id: 'a', time: '22:00' }), sched({ id: 'b', time: '11:30' })], now)
    expect(r?.s.id).toBe('b')
    expect(r?.inMin).toBe(90)
  })
  it('ignora los apagados y los ya pasados hoy', () => {
    const r = nextRun([sched({ id: 'a', time: '09:00' }), sched({ id: 'b', time: '12:00', enabled: false })], now)
    expect(r?.s.id).toBe('a')
    expect(r?.inMin).toBe(23 * 60)
  })
  it('respeta "saltear hoy"', () => {
    const r = nextRun([sched({ time: '12:00', skipDate: dayKey(now) })], now)
    expect(r?.inMin).toBe(26 * 60)
  })
})
