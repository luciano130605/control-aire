/** Esqueleto de carga mientras la app se conecta al ESP32. */
export function Skeleton() {
  const b = 'sk rounded-full'
  return (
    <div className="px-5 pt-[calc(var(--st)+12px)]" aria-busy="true" aria-label="Cargando">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className={`${b} h-3 w-24`} />
          <div className={`${b} h-7 w-40`} />
        </div>
        <div className="flex gap-2">
          <div className={`${b} h-11 w-32`} />
          <div className={`${b} size-11`} />
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <div className={`${b} h-[38px] w-32`} />
        <div className={`${b} h-[38px] w-24`} />
      </div>
      <div className="sk mx-auto mt-6 h-[60px] w-[250px] rounded-[16px]" />
      <div className="sk mx-auto mt-6 size-[230px] rounded-full" />
      <div className="sk mt-8 h-[120px] rounded-[24px]" />
      <div className="sk mt-4 h-[72px] rounded-[22px]" />
      <p className="mt-6 text-center text-[13px] font-medium text-mute">Conectando con tu ESP32…</p>
    </div>
  )
}
