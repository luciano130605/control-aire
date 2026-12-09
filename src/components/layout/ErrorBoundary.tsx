import { Component, type ErrorInfo, type ReactNode } from 'react'

interface State {
  error: Error | null
}

/** Si algo se rompe, en vez de una pantalla en blanco se muestra esto. */
export class ErrorBoundary extends Component<{ children: ReactNode; onReset?: () => void }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Frío: error en la interfaz', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="flex h-full flex-col items-center justify-center px-8 text-center">
        <svg width="150" height="120" viewBox="0 0 150 120" aria-hidden>
          <ellipse cx="75" cy="110" rx="50" ry="6" fill="#000" opacity=".06" />
          <rect x="16" y="22" width="118" height="34" rx="11" fill="#fff" stroke="#E2DDD5" strokeWidth="1.5" />
          <rect x="28" y="46" width="94" height="5" rx="2.5" fill="#DCD7CF" />
          <path d="M40 60c0 18 10 22 6 40" fill="none" stroke="#B9B3A8" strokeWidth="3" strokeLinecap="round" />
          <rect x="38" y="98" width="16" height="13" rx="3.5" fill="#4B4F58" />
          <path d="M66 82l8-6M68 94h10M66 104l8 5" stroke="#F43F5E" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="112" cy="84" r="16" fill="#FFE4E6" />
          <path d="M112 76v10M112 91v.5" stroke="#E11D48" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
        <h2 className="mt-5 text-[22px] font-bold tracking-[-0.5px]">Algo salió mal</h2>
        <p className="mt-1.5 max-w-[280px] text-[14px] leading-snug text-mute">La app tuvo un problema inesperado. Tus horarios y ajustes siguen guardados.</p>
        <p className="mt-3 max-w-[300px] truncate rounded-full bg-soft px-3 py-1 font-mono text-[11px] text-mute">{this.state.error.message}</p>
        <div className="mt-6 flex w-full max-w-[300px] flex-col gap-2">
          <button type="button" onClick={() => this.setState({ error: null })} className="h-[52px] rounded-[18px] bg-strong text-[15px] font-semibold text-on-strong">
            Reintentar
          </button>
          {this.props.onReset && (
            <button
              type="button"
              onClick={() => {
                this.props.onReset?.()
                this.setState({ error: null })
              }}
              className="py-2.5 text-[14px] font-semibold text-[#E11D48]"
            >
              Restablecer la app
            </button>
          )}
        </div>
      </div>
    )
  }
}
