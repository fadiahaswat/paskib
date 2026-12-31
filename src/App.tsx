import { lazy, Suspense, useEffect } from "react"
import { ErrorBoundary } from "./components/ErrorBoundary"
import { AppProvider, useApp } from "./context/AppContext"
import { LoginScreen } from "./features/users/UsersAndAuditModal"

export type { View } from "./AppShell"

// Keep post-login workspaces and reports off the initial login critical path.
const AppShell = lazy(() => import("./AppShell"))

function WorkspaceLoading() {
  return (
    <main className="grid min-h-screen gap-4 p-4 sm:p-8 lg:ml-72" role="status" aria-busy="true">
      <span className="sr-only">Memuat halaman…</span>
      <div className="h-12 rounded-xl bg-white animate-pulse" aria-hidden="true" />
      <div className="h-7 w-44 rounded-lg bg-slate-200 animate-pulse" aria-hidden="true" />
      <div className="grid gap-4 sm:grid-cols-2" aria-hidden="true">
        <div className="h-36 rounded-2xl bg-white animate-pulse" />
        <div className="h-36 rounded-2xl bg-white animate-pulse" />
      </div>
      <div className="h-72 rounded-2xl bg-white animate-pulse" aria-hidden="true" />
    </main>
  )
}

function AppEntry() {
  const { isAuthenticated } = useApp()
  useEffect(() => {
    if (!isAuthenticated) {
      document.title = "BACAPASMUIN! — Seleksi Paskibraka 2027"
    }
  }, [isAuthenticated])

  if (!isAuthenticated) return <LoginScreen />

  return (
    <Suspense fallback={<WorkspaceLoading />}>
      <AppShell />
    </Suspense>
  )
}

export default function App() {
  return (
    <ErrorBoundary fallbackTitle="Aplikasi mengalami kendala tak terduga">
      <AppProvider>
        <AppEntry />
      </AppProvider>
    </ErrorBoundary>
  )
}
