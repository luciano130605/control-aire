import type { Period } from '../../lib/types'

export interface Series {
  labels: string[]
  names: string[]
  hours: number[]
  unit: string
  delta: number // % vs período anterior
  deltaLabel: string
}

/** Datos de ejemplo. En la versión real salen del historial que guarda el ESP32. */
export const USAGE: Record<Period, Series> = {
  day: {
    labels: ['0', '4', '8', '12', '16', '20'],
    names: ['00 a 04 h', '04 a 08 h', '08 a 12 h', '12 a 16 h', '16 a 20 h', '20 a 24 h'],
    hours: [3.2, 1.4, 0, 0.6, 1.8, 3.6],
    unit: 'hoy',
    delta: 8,
    deltaLabel: 'vs ayer',
  },
  week: {
    labels: ['L', 'M', 'M', 'J', 'V', 'S', 'D'],
    names: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'],
    hours: [3.4, 4.6, 2.9, 5.7, 5.1, 6.9, 2.4],
    unit: 'esta semana',
    delta: -12,
    deltaLabel: 'vs semana anterior',
  },
  month: {
    labels: ['S1', 'S2', 'S3', 'S4'],
    names: ['Semana 1', 'Semana 2', 'Semana 3', 'Semana 4'],
    hours: [24, 29, 27, 31],
    unit: 'este mes',
    delta: 21,
    deltaLabel: 'vs noviembre',
  },
}

/** Temperatura de la pieza durante el día (una lectura por hora). */
export const TEMP_DAY = [26.1, 25.6, 25.2, 24.9, 24.8, 25.1, 25.9, 26.8, 27.6, 28.3, 28.9, 29.4, 29.2, 28.6, 27.4, 26.2, 25.4, 24.8, 24.6, 25.2, 26.4, 27.2, 27.0, 26.8]
