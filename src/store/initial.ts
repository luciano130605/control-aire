import type { AppState } from '../lib/types'

const weekdays: AppState['schedules'][number]['days'] = [true, true, true, true, true, false, false]

export const initialState: AppState = {
  activeRoomId: 'dorm',
  rooms: [
    { id: 'dorm', name: 'Dormitorio', brand: 'Split LG', on: true, target: 24, current: 27.1, humidity: 54, mode: 'cool', fan: 2, swing: true, offAt: null },
    { id: 'living', name: 'Living', brand: 'Split BGH', on: false, target: 23, current: 28.4, humidity: 58, mode: 'cool', fan: 0, swing: true, offAt: null },
  ],
  schedules: [
    { id: 's1', roomId: 'dorm', time: '07:30', action: 'off', mode: 'cool', temp: 24, days: [...weekdays], enabled: true, label: 'Antes de ir a trabajar' },
    { id: 's2', roomId: 'dorm', time: '18:00', action: 'on', mode: 'cool', temp: 24, days: [...weekdays], enabled: true, label: 'Antes de llegar' },
    { id: 's3', roomId: 'dorm', time: '00:30', action: 'off', mode: 'cool', temp: 24, days: [true, true, true, true, true, true, true], enabled: true, label: 'Apagar a la noche' },
    { id: 's5', roomId: 'dorm', time: '15:00', action: 'on', mode: 'cool', temp: 25, fan: 1, days: [false, false, false, false, false, true, true], enabled: true, label: 'Siesta del finde' },
    { id: 's4', roomId: 'living', time: '14:00', action: 'on', mode: 'cool', temp: 25, days: [false, false, false, false, false, true, true], enabled: false, label: 'Siesta' },
  ],
  autoRule: true,
  notifications: true,
  device: { online: true, lastSeen: Date.now(), ip: '192.168.0.47', rssi: -58, protocol: 'LG2', firmware: '0.3.1' },
  tariff: { kwhPrice: 129, acKw: 1.2 },
  members: [{ id: 'me', name: 'Vos', role: 'owner' }],
}
