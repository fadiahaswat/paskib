import { createServer } from "vite"
import { createElement } from "react"
import { renderToPipeableStream } from "react-dom/server"
import { PassThrough } from "node:stream"
import { readFile } from "node:fs/promises"
import assert from "node:assert/strict"

// Rendering-only smoke test. No browser, no production account, no network.
const server = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: "custom",
  logLevel: "silent",
})
const savedFetch = globalThis.fetch
globalThis.fetch = async () => { throw Error("Network disabled for UX smoke test") }
const map = new Map()
const storage = {
  getItem: (key) => map.get(key) ?? null,
  setItem: (key, value) => map.set(key, String(value)),
  removeItem: (key) => map.delete(key),
  clear: () => map.clear(),
  key: (index) => [...map.keys()][index] ?? null,
  get length() { return map.size },
}
globalThis.localStorage = storage
globalThis.window = { localStorage: storage, location: { hash: "#overview", origin: "http://example.invalid" }, matchMedia: () => ({ matches: false }) }
const candidate = {
  id: "ux-test-candidate", number: "TEST-001", name: "Santri Simulasi",
  school: "Sekolah Uji", gender: "Putra", birthDate: "2009-08-18",
  heightCm: 170, weightKg: 62, pip: null, tiu: null, pbb: null, fitness: null,
  personality: null, avatar: "SS", stage: 1, stageStatuses: Array(8).fill("active"),
  documents: Array(6).fill(false), physicalMetrics: [],
  cycleId: "cycle-2027-kab", updatedAt: "2026-12-24",
}
function htmlFor(App) {
  return new Promise((resolve, reject) => {
    let result = "", error = null
    const stream = new PassThrough()
    stream.on("data", (chunk) => { result += chunk.toString() })
    stream.on("end", () => error ? reject(error) : resolve(result))
    stream.on("error", reject)
    const renderer = renderToPipeableStream(createElement(App), {
      onAllReady() { renderer.pipe(stream) },
      onError(err) { error = err },
      onShellError: reject,
    })
  })
}
try {
  const { candidates: seededCandidates } = await server.ssrLoadModule("/src/data/initialData.ts")
  const { default: App } = await server.ssrLoadModule("/src/App.tsx")
  async function render(role, view, expectations, auth = true) {
    storage.clear()
    window.location.hash = "#" + view
    const user = { id: "ux-test-user", name: role === "candidate" ? candidate.name : "Pelatih Simulasi",
      email: "test@example.invalid", role, avatar: "TS", title: "Uji UI", active: true,
      ...(role === "candidate" ? { candidateId: candidate.id } : {}) }
    for (const [key, value] of Object.entries({
      "paska-clean-users": [user], "paska-clean-current-user": user.id,
      "paska-clean-auth": auth, "paska-clean-candidates": [candidate],
      "paska-deleted-candidate-ids": seededCandidates.map((item) => item.id),
      "paska-clean-records": {}, "paska-clean-sessions": [],
      "paska-clean-audit": [], "paska-clean-schedules": [],
      "paska-clean-cat-attempts": [],
    })) storage.setItem(key, JSON.stringify(value))
    storage.setItem("paska-enforce-auth-v1", "true")
    storage.setItem("paska-gas-auto-sync", "false")
    const html = await htmlFor(App)
    for (const expected of expectations) assert(html.includes(expected), `${role}/${view}: missing ${expected}`)
    assert(!html.includes("Aplikasi mengalami kendala tak terduga"))
    console.log("PASS", role, view)
    return html
  }
  const login = await render("candidate", "candidate-home", ["nik-mobile-input", "Masuk sebagai santri"], false)
  assert(!login.includes("nik-otp-0"))
  assert(login.includes("Privasi &amp; penggunaan portal"))
  assert(login.includes("orang tua atau wali"))
  const candidateRoutes = {
    "candidate-home": ["Beranda santri", "Belum ada jadwal baru", "Latihan mandiri hari ini"],
    "candidate-profile": ["Profil saya", "Kelengkapan berkas", "Keluar akun"],
    "candidate-stages": ["Tahapan seleksi", "Hasil &amp; riwayat", "Peringkat"],
    "candidate-progress": ["Perkembangan saya", "Rapor PNG"],
    "candidate-results": ["Hasil &amp; riwayat", "Riwayat PNG"],
    "candidate-ranking": ["Peringkat Sementara", "Peringkat saya PNG"],
    "cat-bank": ["Rangkaian ujian", "Mulai ujian PIP"],
    "anamnesis": ["Screening Kesehatan"],
    "ishihara": ["Tes Buta Warna"],
    "standards": ["Kalkulator usia"],
    "documents": ["Dokumen &amp; pengumuman"],
    "guide": ["Panduan Seleksi"],
  }
  const staffRoutes = {
    overview: ["Agenda hari ini", "Santri perlu tindak lanjut"],
    candidates: ["Kandidat"],
    stages: ["Kesiapan Tahapan Seleksi", "Rekap tahap PNG"],
    documents: ["Manajemen dokumen"],
    sessions: ["Sesi seleksi &amp; latihan"],
    "cat-bank": ["Rangkaian ujian", "Mulai ujian PIP"],
    anamnesis: ["Screening Kesehatan"],
    ishihara: ["Skrining Buta Warna"],
    progress: ["Perkembangan Santri", "Rekap santri PNG"],
    ranking: ["Peringkat Sementara", "Rekap peringkat PNG"],
    standards: ["Kalkulator usia", "Staf &amp; audit"],
    guide: ["Panduan Seleksi"],
    "users-audit": ["Manajemen Pengguna"],
  }
  for (const [view, expected] of Object.entries(candidateRoutes)) await render("candidate", view, expected)
  for (const [view, expected] of Object.entries(staffRoutes)) await render("admin", view, expected)
  // A candidate cannot open a staff-only route; all old route IDs remain usable.
  const denied = await render("candidate", "users-audit", ["Beranda santri"])
  assert(!denied.includes("Manajemen Pengguna &amp; Jejak Audit"))
  const examSource = await readFile("src/features/cat/CatBankView.tsx", "utf8")
  assert.equal((examSource.match(/<ExamJourney phase=\{sessionPhase\}/g) || []).length, 5)
  assert(examSource.includes("createPortal(content, document.body)"))
  console.log("PASS route guard and all five CAT phase indicators")
} finally {
  globalThis.fetch = savedFetch
  await server.close()
}
