import { lazy, Suspense, useEffect } from "react"
import { ErrorBoundary } from "./components/ErrorBoundary"
import { AppProvider, useApp } from "./context/AppContext"
import { LoginScreen } from "./features/users/UsersAndAuditModal"

export type { View } from "./AppShell"

// Keep post-login workspaces and reports off the initial login critical path.
const AppShell = lazy(() => import("./AppShell"))

function AppEntry() {
  const { isAuthenticated } = useApp()
  useEffect(() => {
    if (!isAuthenticated) {
      document.title = "BACAPASMUIN! — Seleksi Paskibraka 2027"
    }
  }, [isAuthenticated])

  if (!isAuthenticated) return <LoginScreen />

  return (
    <Suspense fallback={<main className="grid min-h-screen place-items-center text-sm font-semibold text-stone-600" role="status">Memuat halaman…</main>}>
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
