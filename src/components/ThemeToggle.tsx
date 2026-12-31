import { useState } from "react"
import { Moon, Sun } from "lucide-react"

const storageKey = "paska-ui-theme"
export function ThemeToggle() {
  const [light, setLight] = useState(() => typeof document !== "undefined" && document.documentElement.dataset.theme === "light")
  function toggle() {
    const theme = light ? "dark" : "light"
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#1e2a3a" : "#293648")
    try { localStorage.setItem(storageKey, theme) } catch { /* storage unavailable */ }
    setLight(!light)
  }

  return <button type="button" onClick={toggle} aria-label={light ? "Aktifkan mode gelap" : "Aktifkan mode terang"} title={light ? "Mode gelap" : "Mode terang"} className="theme-toggle flex size-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100">
    {light ? <Moon className="size-4.5" /> : <Sun className="size-4.5" />}
  </button>
}
