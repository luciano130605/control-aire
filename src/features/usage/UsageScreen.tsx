import { motion } from 'motion/react'
import { useState } from 'react'
import { IcoChevron, IcoCoin, IcoEnergy, IcoLeaf } from '../../components/icons/Icons'
import { Group, Row } from '../../components/ui/IosForm'
import { Item, ScreenHeader, Stagger } from '../../components/layout/Stagger'
import { AnimatedNumber } from '../../components/ui/AnimatedNumber'
import { Segmented } from '../../components/ui/Segmented'
import { StatCard, StatCell } from '../../components/ui/StatCard'
import { fmt1, money } from '../../lib/format'
import type { Period } from '../../lib/types'
import { useStore } from '../../store/AppStore'
import { BarChart } from './BarChart'
import { TariffSheet } from './TariffSheet'
import { TempChart } from './TempChart'
import { TEMP_DAY, USAGE } from './data'

const SEL_DEFAULT: Record<Period, number> = { day: 5, week: 5, month: 3 }
const CHART_TITLE: Record<Period, string> = { day: 'Horas por franja', week: 'Horas por día', month: 'Horas por semana' }

export function UsageScreen() {
  const { room, state } = useStore()
  const [tariffOpen, setTariffOpen] = useState(false)
  const { kwhPrice, acKw } = state.tariff
  const [period, setPeriod] = useState<Period>('week')
  const [sel, setSel] = useState(SEL_DEFAULT)
  const s = USAGE[period]
  const total = s.hours.reduce((a, b) => a + b, 0)
  const kwh = total * acKw
  const cost = kwh * kwhPrice
  const up = s.delta > 0
  const i = sel[period]

  return (
    <Stagger className="pb-4">
      <Item>
        <ScreenHeader title="Consumo" subtitle="Estimado según las horas de uso" />
      </Item>
      <Item>
        <Segmented
          className="mb-4"
          value={period}
          onChange={setPeriod}
          options={[
            { value: 'day', label: 'Día' },
            { value: 'week', label: 'Semana' },
            { value: 'month', label: 'Mes' },
          ]}
        />
      </Item>

      {/* resumen */}
      <Item>
        <StatCard cols="grid-cols-[1.1fr_1fr_1fr]">
          <StatCell first label="Uso" foot={`${up ? '↑' : '↓'} ${Math.abs(s.delta)}% ${s.deltaLabel.split(' ').slice(0, 2).join(' ')}`} footColor={up ? '#C2410C' : '#15803D'}>
            <div className="display text-[30px] leading-none font-semibold tabular-nums">
              <AnimatedNumber value={total} />
              <span className="ml-0.5 text-[14px] tracking-normal text-mute">h</span>
            </div>
          </StatCell>
          <StatCell label="Energía" foot="aprox." footColor="var(--color-mute)">
            <div className="flex items-center gap-1.5">
              <IcoEnergy size={20} />
              <span className="display text-[22px] leading-none font-semibold tabular-nums">
                <AnimatedNumber value={kwh} />
              </span>
            </div>
            <span className="-mt-1 text-[11.5px] font-semibold text-mute">kWh</span>
          </StatCell>
          <StatCell label="Costo" foot={`$${kwhPrice}/kWh`} footColor="var(--color-mute)">
            <div className="flex items-center gap-1.5">
              <IcoCoin size={20} />
              <span className="display text-[20px] leading-none font-semibold tabular-nums">
                <AnimatedNumber value={cost} format={money} />
              </span>
            </div>
            <span className="-mt-1 text-[11.5px] font-semibold text-mute">ARS</span>
          </StatCell>
        </StatCard>
      </Item>

      {/* tarifa */}
      <Item className="mt-2.5">
        <Group className="rounded-[24px] border border-line">
          <button type="button" onClick={() => setTariffOpen(true)} className="w-full text-left">
            <Row label="Tarifa">
              <span className="flex items-center gap-1 text-[15px] text-mute tabular-nums">
                {money(kwhPrice)}/kWh · {fmt1(acKw)} kW <IcoChevron size={14} color="currentColor" />
              </span>
            </Row>
          </button>
        </Group>
      </Item>

      {/* gráfico */}
      <Item className="mt-6">
        <div className="mb-2.5 flex items-baseline justify-between">
          <h2 className="text-[15px] font-semibold tracking-[-0.2px]">{CHART_TITLE[period]}</h2>
          <motion.span key={`${period}-${i}`} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-[12.5px] font-semibold text-mute tabular-nums">
            {s.names[i]} · <span className="text-ink">{fmt1(s.hours[i] ?? 0)} h</span>
          </motion.span>
        </div>
        <div className="rounded-[24px] border border-line bg-card px-4 pt-2 pb-3.5">
          <BarChart series={s} selected={i} onSelect={(n) => setSel((p) => ({ ...p, [period]: n }))} color="var(--color-strong)" />
        </div>
      </Item>

      {/* temperatura */}
      <Item className="mt-6">
        <div className="mb-2.5 flex items-baseline justify-between">
          <h2 className="text-[15px] font-semibold tracking-[-0.2px]">Temperatura de la pieza</h2>
          <span className="text-[12.5px] font-medium text-mute">hoy</span>
        </div>
        <div className="rounded-[24px] border border-line bg-card px-4 pt-2 pb-3.5">
          <TempChart now={room.current} />
          <div className="mt-2 flex justify-between text-[12px] font-medium text-mute tabular-nums">
            <span>mín {fmt1(Math.min(...TEMP_DAY))}°</span>
            <span className="font-semibold text-ink">ahora {fmt1(room.current)}°</span>
            <span>máx {fmt1(Math.max(...TEMP_DAY))}°</span>
          </div>
        </div>
      </Item>

      {/* consejo */}
      <Item className="mt-6">
        <div className="flex items-center gap-3.5 rounded-[24px] border border-[#CFEFD6] bg-gradient-to-r from-[#EFFBF1] to-card p-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-white">
            <IcoLeaf size={26} />
          </span>
          <p className="text-[13.5px] leading-snug">
            <b className="font-semibold">Subí 1° y ahorrá cerca de un 7%.</b> <span className="text-mute">Con 25° en vez de 24° gastarías unos {money(cost * 0.07)} menos.</span>
          </p>
        </div>
      </Item>
    <TariffSheet open={tariffOpen} onClose={() => setTariffOpen(false)} />
    </Stagger>
  )
}
