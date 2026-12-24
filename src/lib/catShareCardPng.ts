export type CandidateCatSummaryRow = {
  candidateKey: string
  candidateId: string
  candidateName: string
  candidateNumber: string
  attemptCount: number
  latestAttemptId: string
  latestPackageName: string
  latestPip: number
  latestTiu: number
  latestCombined: number
  latestPipPassed: boolean
  latestTiuPassed: boolean
  latestFinalizedAt: string
  bestPip: number
  bestTiu: number
  bestCombined: number
  bestPipPassed: boolean
  bestTiuPassed: boolean
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function truncateText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string {
  if (ctx.measureText(text).width <= maxWidth) return text
  let trimmed = text
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1)
  }
  return `${trimmed}…`
}

async function deliverCanvasPng(
  canvas: HTMLCanvasElement,
  filename: string,
  shareTitle: string,
  shareText: string,
  preferNativeShare = false,
): Promise<"shared" | "downloaded"> {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), "image/png", 1),
  )
  if (!blob) {
    throw new Error("Gagal membuat gambar PNG.")
  }

  if (preferNativeShare && typeof navigator !== "undefined" && "share" in navigator) {
    try {
      const file = new File([blob], filename, { type: "image/png" })
      const nav = navigator as Navigator & {
        canShare?: (data: ShareData) => boolean
      }
      if (!nav.canShare || nav.canShare({ files: [file] })) {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          files: [file],
        })
        return "shared"
      }
    } catch (err) {
      // If user canceled native share, stop without forcing download
      if (err instanceof Error && err.name === "AbortError") {
        return "shared"
      }
    }
  }

  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
  return "downloaded"
}

function formatDateId(isoLike: string): string {
  try {
    const d = new Date(isoLike.replace(" ", "T"))
    if (Number.isNaN(d.getTime())) return isoLike
    return d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
  } catch {
    return isoLike
  }
}

/**
 * Generates a 1080x1350 (4:5 Portrait — IG Feed / IG Story / WA friendly)
 * Modern Presidential / Garuda Editorial PNG card for an individual candidate's CAT summary.
 */
export async function exportCandidateCatCardPng(
  row: CandidateCatSummaryRow,
  options?: { preferShare?: boolean; passingGradePip?: number; passingGradeTiu?: number },
): Promise<"shared" | "downloaded"> {
  const W = 1080
  const H = 1350
  const pgPip = options?.passingGradePip ?? 70
  const pgTiu = options?.passingGradeTiu ?? 70

  const canvas = document.createElement("canvas")
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas tidak tersedia.")

  // 1. Warm Alabaster Canvas Background
  ctx.fillStyle = "#F7F5F0"
  ctx.fillRect(0, 0, W, H)

  // 2. Top Ceremonial Crimson-Gold Ribbon
  const ribbonGrad = ctx.createLinearGradient(0, 0, W, 0)
  ribbonGrad.addColorStop(0, "#7F1D1D")
  ribbonGrad.addColorStop(0.55, "#DC2626")
  ribbonGrad.addColorStop(1, "#D97706")
  ctx.fillStyle = ribbonGrad
  ctx.fillRect(0, 0, W, 16)

  // 3. Presidential Header Block
  const headerGrad = ctx.createLinearGradient(0, 16, W, 330)
  headerGrad.addColorStop(0, "#241312")
  headerGrad.addColorStop(0.55, "#3D1212")
  headerGrad.addColorStop(1, "#1C1917")
  ctx.fillStyle = headerGrad
  ctx.fillRect(0, 16, W, 324)

  // Gold hairline at bottom of header
  ctx.fillStyle = "rgba(251, 191, 36, 0.35)"
  ctx.fillRect(0, 338, W, 2)

  // Header Typography
  ctx.fillStyle = "#FCD34D"
  ctx.font = "700 22px 'Plus Jakarta Sans', system-ui, sans-serif"
  ctx.fillText("HASIL EVALUASI CAT · PASKIBRAKA 2027", 72, 92)

  ctx.fillStyle = "#FFFFFF"
  ctx.font = "800 54px 'Sora', 'Plus Jakarta Sans', system-ui, sans-serif"
  ctx.fillText("BACAPASMUIN!", 72, 160)

  ctx.fillStyle = "#D6D3D1"
  ctx.font = "500 24px 'Plus Jakarta Sans', system-ui, sans-serif"
  ctx.fillText("Madrasah Mu'allimin Muhammadiyah Yogyakarta", 72, 204)

  // Status Pill in Header
  const bothPassed = row.bestPipPassed && row.bestTiuPassed
  const badgeLabel = bothPassed
    ? "LOLOS AMBANG BATAS PIP & TIU"
    : row.bestPipPassed || row.bestTiuPassed
      ? "SEBAGIAN MEMENUHI AMBANG BATAS"
      : "DALAM PEMBINAAN / REMEDIAL"
  ctx.font = "700 20px 'Plus Jakarta Sans', system-ui, sans-serif"
  const badgeW = ctx.measureText(badgeLabel).width + 48
  drawRoundedRect(ctx, 72, 240, badgeW, 48, 24)
  ctx.fillStyle = bothPassed
    ? "rgba(16, 185, 129, 0.2)"
    : "rgba(245, 158, 11, 0.22)"
  ctx.fill()
  ctx.strokeStyle = bothPassed
    ? "rgba(52, 211, 153, 0.55)"
    : "rgba(251, 191, 36, 0.55)"
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.fillStyle = bothPassed ? "#6EE7B7" : "#FDE68A"
  ctx.fillText(badgeLabel, 96, 271)

  // 4. Candidate Identity Card
  drawRoundedRect(ctx, 64, 382, W - 128, 176, 28)
  ctx.fillStyle = "#FFFFFF"
  ctx.fill()
  ctx.strokeStyle = "rgba(28, 25, 23, 0.1)"
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.fillStyle = "#78716C"
  ctx.font = "700 20px 'Plus Jakarta Sans', system-ui, sans-serif"
  ctx.fillText("PESERTA / SANTRI", 104, 430)

  ctx.fillStyle = "#1C1917"
  ctx.font = "800 42px 'Sora', 'Plus Jakarta Sans', system-ui, sans-serif"
  ctx.fillText(truncateText(ctx, row.candidateName, W - 240), 104, 486)

  ctx.fillStyle = "#57534E"
  ctx.font = "600 22px 'Plus Jakarta Sans', system-ui, sans-serif"
  ctx.fillText(
    `${row.candidateNumber}  ·  ${row.attemptCount}x Percobaan CAT  ·  Terakhir ${formatDateId(row.latestFinalizedAt)}`,
    104,
    528,
  )

  // 5. Two Side-by-Side Score Cards: NILAI TERAKHIR & NILAI TERBAIK
  const cardY = 594
  const cardH = 380
  const gap = 32
  const cardW = (W - 128 - gap) / 2

  // Left Card: NILAI TERAKHIR
  drawRoundedRect(ctx, 64, cardY, cardW, cardH, 28)
  ctx.fillStyle = "#FFFFFF"
  ctx.fill()
  ctx.strokeStyle = "rgba(28, 25, 23, 0.1)"
  ctx.lineWidth = 2
  ctx.stroke()

  // Crimson top bar
  drawRoundedRect(ctx, 64, cardY, cardW, 10, 5)
  ctx.fillStyle = "#B91C1C"
  ctx.fill()

  ctx.fillStyle = "#B91C1C"
  ctx.font = "800 22px 'Plus Jakarta Sans', system-ui, sans-serif"
  ctx.fillText("NILAI TERAKHIR", 100, cardY + 58)

  ctx.fillStyle = "#78716C"
  ctx.font = "600 20px 'Plus Jakarta Sans', system-ui, sans-serif"
  ctx.fillText(formatDateId(row.latestFinalizedAt), 100, cardY + 90)

  // Latest PIP & TIU
  ctx.fillStyle = "#57534E"
  ctx.font = "700 20px 'Plus Jakarta Sans', system-ui, sans-serif"
  ctx.fillText("TAHAP 2 · PIP", 100, cardY + 150)
  ctx.fillText("TAHAP 3 · TIU", 100 + cardW / 2 - 12, cardY + 150)

  ctx.fillStyle = row.latestPipPassed ? "#047857" : "#B91C1C"
  ctx.font = "800 68px 'Sora', system-ui, sans-serif"
  ctx.fillText(String(Math.round(row.latestPip)), 100, cardY + 225)

  ctx.fillStyle = row.latestTiuPassed ? "#047857" : "#B91C1C"
  ctx.font = "800 68px 'Sora', system-ui, sans-serif"
  ctx.fillText(String(Math.round(row.latestTiu)), 100 + cardW / 2 - 12, cardY + 225)

  // Latest Combined Footer Box
  drawRoundedRect(ctx, 100, cardY + 266, cardW - 72, 78, 18)
  ctx.fillStyle = "#F7F5F0"
  ctx.fill()
  ctx.fillStyle = "#57534E"
  ctx.font = "700 18px 'Plus Jakarta Sans', system-ui, sans-serif"
  ctx.fillText("RATA-RATA TERAKHIR", 124, cardY + 300)
  ctx.fillStyle = "#1C1917"
  ctx.font = "800 32px 'Sora', system-ui, sans-serif"
  ctx.fillText(`${row.latestCombined.toFixed(1)}`, 124, cardY + 334)

  // Right Card: NILAI TERBAIK (Garuda Gold Theme)
  const rightX = 64 + cardW + gap
  drawRoundedRect(ctx, rightX, cardY, cardW, cardH, 28)
  ctx.fillStyle = "#FFFDF7"
  ctx.fill()
  ctx.strokeStyle = "rgba(180, 83, 9, 0.35)"
  ctx.lineWidth = 2.5
  ctx.stroke()

  // Gold top bar
  drawRoundedRect(ctx, rightX, cardY, cardW, 10, 5)
  ctx.fillStyle = "#D97706"
  ctx.fill()

  ctx.fillStyle = "#B45309"
  ctx.font = "800 22px 'Plus Jakarta Sans', system-ui, sans-serif"
  ctx.fillText("★ NILAI TERBAIK", rightX + 36, cardY + 58)

  ctx.fillStyle = "#92400E"
  ctx.font = "600 20px 'Plus Jakarta Sans', system-ui, sans-serif"
  ctx.fillText(`Rekor dari ${row.attemptCount}x percobaan`, rightX + 36, cardY + 90)

  ctx.fillStyle = "#78716C"
  ctx.font = "700 20px 'Plus Jakarta Sans', system-ui, sans-serif"
  ctx.fillText("PIP TERBAIK", rightX + 36, cardY + 150)
  ctx.fillText("TIU TERBAIK", rightX + 36 + cardW / 2 - 12, cardY + 150)

  ctx.fillStyle = row.bestPipPassed ? "#047857" : "#B45309"
  ctx.font = "800 68px 'Sora', system-ui, sans-serif"
  ctx.fillText(String(Math.round(row.bestPip)), rightX + 36, cardY + 225)

  ctx.fillStyle = row.bestTiuPassed ? "#047857" : "#B45309"
  ctx.font = "800 68px 'Sora', system-ui, sans-serif"
  ctx.fillText(
    String(Math.round(row.bestTiu)),
    rightX + 36 + cardW / 2 - 12,
    cardY + 225,
  )

  drawRoundedRect(ctx, rightX + 36, cardY + 266, cardW - 72, 78, 18)
  ctx.fillStyle = "#FEF3C7"
  ctx.fill()
  ctx.fillStyle = "#92400E"
  ctx.font = "700 18px 'Plus Jakarta Sans', system-ui, sans-serif"
  ctx.fillText("GABUNGAN TERBAIK", rightX + 60, cardY + 300)
  ctx.fillStyle = "#451A03"
  ctx.font = "800 32px 'Sora', system-ui, sans-serif"
  ctx.fillText(`${row.bestCombined.toFixed(1)}`, rightX + 60, cardY + 334)

  // 6. Visual Passing-Grade Progress Bars (Best Scores)
  const barCardY = 1006
  drawRoundedRect(ctx, 64, barCardY, W - 128, 212, 28)
  ctx.fillStyle = "#FFFFFF"
  ctx.fill()
  ctx.strokeStyle = "rgba(28, 25, 23, 0.1)"
  ctx.lineWidth = 2
  ctx.stroke()

  const drawBar = (
    y: number,
    title: string,
    score: number,
    pg: number,
    color: string,
  ) => {
    const bx = 104
    const bw = W - 208
    ctx.fillStyle = "#1C1917"
    ctx.font = "700 22px 'Plus Jakarta Sans', system-ui, sans-serif"
    ctx.fillText(title, bx, y)

    const rightLabel = `${Math.round(score)} / 100  (PG ${pg})`
    ctx.fillStyle = score >= pg ? "#047857" : "#B91C1C"
    ctx.font = "800 22px 'Sora', system-ui, sans-serif"
    const rw = ctx.measureText(rightLabel).width
    ctx.fillText(rightLabel, bx + bw - rw, y)

    // Track
    drawRoundedRect(ctx, bx, y + 16, bw, 22, 11)
    ctx.fillStyle = "#EFECE5"
    ctx.fill()

    // Fill
    const fillW = Math.max(12, Math.min(bw, (score / 100) * bw))
    drawRoundedRect(ctx, bx, y + 16, fillW, 22, 11)
    ctx.fillStyle = color
    ctx.fill()

    // Threshold marker
    const pgX = bx + (pg / 100) * bw
    ctx.fillStyle = "#1C1917"
    ctx.fillRect(pgX - 2, y + 12, 4, 30)
  }

  drawBar(
    barCardY + 56,
    "Capaian Terbaik Tahap 2 (PIP · Ideologi Pancasila)",
    row.bestPip,
    pgPip,
    row.bestPip >= pgPip ? "#059669" : "#DC2626",
  )
  drawBar(
    barCardY + 148,
    "Capaian Terbaik Tahap 3 (TIU · Intelegensia Umum)",
    row.bestTiu,
    pgTiu,
    row.bestTiu >= pgTiu ? "#D97706" : "#DC2626",
  )

  // 7. Footer
  ctx.fillStyle = "#78716C"
  ctx.font = "600 20px 'Plus Jakarta Sans', system-ui, sans-serif"
  ctx.fillText("paskib.tontimuallimin.com", 64, H - 56)

  const stamp = `Dicetak ${new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })}`
  const sw = ctx.measureText(stamp).width
  ctx.fillText(stamp, W - 64 - sw, H - 56)

  const slug = row.candidateName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
  return deliverCanvasPng(
    canvas,
    `hasil-cat-${slug || "santri"}.png`,
    `Hasil CAT ${row.candidateName} — BACAPASMUIN!`,
    `Hasil CAT ${row.candidateName}: Nilai Terakhir PIP ${Math.round(row.latestPip)} / TIU ${Math.round(row.latestTiu)} · Nilai Terbaik PIP ${Math.round(row.bestPip)} / TIU ${Math.round(row.bestTiu)}`,
    Boolean(options?.preferShare),
  )
}

/**
 * Generates a shareable PNG summary table of all candidates' latest & best CAT scores
 * for WA groups or Instagram posts.
 */
export async function exportCatLeaderboardPng(
  rows: CandidateCatSummaryRow[],
  options?: { preferShare?: boolean; title?: string },
): Promise<"shared" | "downloaded"> {
  const displayRows = rows.slice(0, 25)
  const W = 1080
  const rowH = 74
  const headerH = 260
  const tableHeadH = 56
  const footerH = 100
  const H = Math.max(820, headerH + tableHeadH + displayRows.length * rowH + footerH + 40)

  const canvas = document.createElement("canvas")
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas tidak tersedia.")

  // Background
  ctx.fillStyle = "#F7F5F0"
  ctx.fillRect(0, 0, W, H)

  // Top Ribbon
  const ribbonGrad = ctx.createLinearGradient(0, 0, W, 0)
  ribbonGrad.addColorStop(0, "#7F1D1D")
  ribbonGrad.addColorStop(0.55, "#DC2626")
  ribbonGrad.addColorStop(1, "#D97706")
  ctx.fillStyle = ribbonGrad
  ctx.fillRect(0, 0, W, 14)

  // Header
  const headerGrad = ctx.createLinearGradient(0, 14, W, headerH)
  headerGrad.addColorStop(0, "#241312")
  headerGrad.addColorStop(0.55, "#3D1212")
  headerGrad.addColorStop(1, "#1C1917")
  ctx.fillStyle = headerGrad
  ctx.fillRect(0, 14, W, headerH - 14)

  ctx.fillStyle = "#FCD34D"
  ctx.font = "700 20px 'Plus Jakarta Sans', system-ui, sans-serif"
  ctx.fillText("REKAP RIWAYAT CAT · NILAI TERAKHIR & TERBAIK", 64, 82)

  ctx.fillStyle = "#FFFFFF"
  ctx.font = "800 44px 'Sora', 'Plus Jakarta Sans', system-ui, sans-serif"
  ctx.fillText(options?.title || "BACAPASMUIN! — Paskibraka 2027", 64, 144)

  ctx.fillStyle = "#D6D3D1"
  ctx.font = "500 22px 'Plus Jakarta Sans', system-ui, sans-serif"
  ctx.fillText(
    `Menampilkan ${displayRows.length} santri (1 baris per santri) · MA Mu'allimin Muhammadiyah Yogyakarta`,
    64,
    190,
  )

  // Table Container
  const tableX = 48
  const tableY = headerH + 24
  const tableW = W - 96
  const tableTotalH = tableHeadH + displayRows.length * rowH

  drawRoundedRect(ctx, tableX, tableY, tableW, tableTotalH, 22)
  ctx.fillStyle = "#FFFFFF"
  ctx.fill()
  ctx.strokeStyle = "rgba(28, 25, 23, 0.1)"
  ctx.lineWidth = 2
  ctx.stroke()

  // Table Header
  drawRoundedRect(ctx, tableX, tableY, tableW, tableHeadH, 22)
  ctx.fillStyle = "#EFECE5"
  ctx.fill()
  ctx.fillRect(tableX, tableY + 28, tableW, tableHeadH - 28)

  ctx.fillStyle = "#57534E"
  ctx.font = "800 17px 'Plus Jakarta Sans', system-ui, sans-serif"
  ctx.fillText("#", tableX + 24, tableY + 35)
  ctx.fillText("NAMA SANTRI", tableX + 74, tableY + 35)
  ctx.fillText("TERAKHIR (PIP / TIU)", tableX + 490, tableY + 35)
  ctx.fillText("★ TERBAIK (PIP / TIU)", tableX + 740, tableY + 35)

  displayRows.forEach((row, idx) => {
    const ry = tableY + tableHeadH + idx * rowH
    if (idx > 0) {
      ctx.fillStyle = "#F0EDE6"
      ctx.fillRect(tableX + 20, ry, tableW - 40, 1.5)
    }

    // Rank / Index
    ctx.fillStyle = idx < 3 ? "#B45309" : "#78716C"
    ctx.font = "800 20px 'Sora', system-ui, sans-serif"
    ctx.fillText(String(idx + 1), tableX + 24, ry + 44)

    // Name & Meta
    ctx.fillStyle = "#1C1917"
    ctx.font = "700 21px 'Plus Jakarta Sans', system-ui, sans-serif"
    ctx.fillText(truncateText(ctx, row.candidateName, 390), tableX + 74, ry + 34)

    ctx.fillStyle = "#78716C"
    ctx.font = "600 15px 'Plus Jakarta Sans', system-ui, sans-serif"
    ctx.fillText(
      `${row.candidateNumber} · ${row.attemptCount}x CAT`,
      tableX + 74,
      ry + 57,
    )

    // Latest
    ctx.fillStyle = "#1C1917"
    ctx.font = "700 22px 'Sora', system-ui, sans-serif"
    ctx.fillText(
      `${Math.round(row.latestPip)}  /  ${Math.round(row.latestTiu)}`,
      tableX + 490,
      ry + 44,
    )

    // Best (Gold/Emerald pill)
    drawRoundedRect(ctx, tableX + 740, ry + 17, 196, 40, 12)
    ctx.fillStyle =
      row.bestPipPassed && row.bestTiuPassed ? "#ECFDF5" : "#FEF3C7"
    ctx.fill()
    ctx.fillStyle =
      row.bestPipPassed && row.bestTiuPassed ? "#047857" : "#92400E"
    ctx.font = "800 22px 'Sora', system-ui, sans-serif"
    ctx.fillText(
      `${Math.round(row.bestPip)}  /  ${Math.round(row.bestTiu)}`,
      tableX + 762,
      ry + 44,
    )
  })

  // Footer
  ctx.fillStyle = "#78716C"
  ctx.font = "600 19px 'Plus Jakarta Sans', system-ui, sans-serif"
  ctx.fillText("paskib.tontimuallimin.com", 48, H - 38)
  const dateStr = `Rekap ${new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })}`
  const dw = ctx.measureText(dateStr).width
  ctx.fillText(dateStr, W - 48 - dw, H - 38)

  return deliverCanvasPng(
    canvas,
    `rekap-riwayat-cat-${new Date().toISOString().slice(0, 10)}.png`,
    "Rekap Riwayat CAT — BACAPASMUIN!",
    `Rekap nilai terakhir & terbaik CAT (${displayRows.length} santri) — BACAPASMUIN!`,
    Boolean(options?.preferShare),
  )
}
