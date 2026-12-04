// S4 Crash fallback: an error boundary so the demo never shows a blank page.
import { Component, type ErrorInfo, type ReactNode } from 'react'
import { STORAGE_KEY } from '../state/store'

export class CrashFallback extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Bearing Fit Explorer crashed:', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="workspace-single" role="alert" data-testid="crash">
        <h1 className="t-heading">Something went wrong.</h1>
        <div>
          <button
            type="button"
            className="btn btn-primary"
            data-testid="crash-reset"
            onClick={() => {
              try {
                localStorage.removeItem(STORAGE_KEY)
              } catch {
                /* storage unavailable */
              }
              location.hash = '#/'
              location.reload()
            }}
          >
            Reset and reload
          </button>
        </div>
      </div>
    )
  }
}
