import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Une clases y resuelve conflictos de Tailwind (la última gana: `h-12` pisa a `h-[60px]`). */
export const cn = (...v: ClassValue[]) => twMerge(clsx(v))
