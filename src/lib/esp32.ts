/**
 * Cliente para el ESP32 (no se usa en el prototipo; la app corre con datos simulados).
 *
 * Protocolo propuesto (JSON por WebSocket en ws://<ip>/ws):
 *  → { "cmd": "set", "power": true, "mode": "cool", "temp": 24, "fan": 2, "swing": true }
 *  ← { "type": "state", "temp": 27.1, "hum": 54, "power": true, "rssi": -58 }
 */
import type { Room } from './types'

export type Esp32Message = { type: 'state'; temp: number; hum: number; power: boolean; rssi: number }

export function connectEsp32(ip: string, onMessage: (m: Esp32Message) => void) {
  const ws = new WebSocket(`ws://${ip}/ws`)
  ws.onmessage = (e) => onMessage(JSON.parse(String(e.data)) as Esp32Message)
  return {
    send(room: Pick<Room, 'on' | 'mode' | 'target' | 'fan' | 'swing'>) {
      ws.send(JSON.stringify({ cmd: 'set', power: room.on, mode: room.mode, temp: room.target, fan: room.fan, swing: room.swing }))
    },
    close: () => ws.close(),
  }
}
