import { Component, type ErrorInfo, type ReactNode } from "react"
import { AlertTriangle, RefreshCw, RotateCcw } from "lucide-react"

interface ErrorBoundaryProps {
  children: ReactNode
  fallbackTitle?: string
  onReset?: () => void
}

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[BACAPASMUIN] Uncaught UI Error:", error, info.componentStack)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
    this.props.onReset?.()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[280px] items-center justify-center p-6">
          <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-6 text-center shadow-sm">
            <div className="mx-auto mb-3 grid size-12 place-items-center rounded-2xl bg-red-50 text-red-600">
              <AlertTriangle className="size-6" />
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              {this.props.fallbackTitle ?? "Terjadi kendala saat memuat halaman"}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Data Anda tetap aman tersimpan. Anda dapat mencoba memuat ulang
              bagian ini atau menyegarkan aplikasi.
            </p>
            {this.state.error?.message ? (
              <p className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-2xs text-slate-600 break-words">
                {this.state.error.message}
              </p>
            ) : null}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={this.handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
              >
                <RotateCcw className="size-3.5" />
                Coba Lagi
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <RefreshCw className="size-3.5" />
                Muat Ulang Halaman
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
