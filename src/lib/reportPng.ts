/** Native, offline PNG reports. Only explicit report fields are rendered. */
export type ReportPngData = {
  title: string
  subtitle?: string
  filename: string
  summary?: Array<{ label: string; value: string }>
  columns?: Array<{ label: string; weight?: number }>
  rows?: string[][]
  note?: string
  /** Medical and other restricted reports are download-only. */
  privateOnly?: boolean
}

export type ReportPngOutcome = { status: "shared" | "downloaded" | "cancelled"; pages: number }

const WIDTH = 1080
const MARGIN = 56
const INNER = WIDTH - MARGIN * 2
const ROWS_PER_PAGE = 18
const FONT = "'Plus Jakarta Sans', Arial, 'DejaVu Sans', sans-serif"
const DISPLAY = "'Sora', 'Plus Jakarta Sans', Arial, 'DejaVu Sans', sans-serif"

export function reportScore(value: number | null | undefined): string {
  return typeof value === "number" && Number.isFinite(value) ? `${Math.round(value * 10) / 10}/100` : "Belum dinilai"
}
export function reportDate(value: string): string {
  const date = new Date(value.length === 10 ? value + "T00:00:00+07:00" : value)
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" })
}

function wrap(ctx: CanvasRenderingContext2D, raw: string, width: number): string[] {
  const words = String(raw || "—").replace(/\b\d{16}\b/g, "[disamarkan]").trim().split(/\s+/)
  const lines: string[] = []
  let line = ""
  for (const word of words) {
    if (ctx.measureText(line ? line + " " + word : word).width <= width) {
      line = line ? line + " " + word : word
      continue
    }
    if (line) { lines.push(line); line = "" }
    for (const character of word) {
      if (line && ctx.measureText(line + character).width > width) {
        lines.push(line)
        line = ""
      }
      line += character
    }
  }
  if (line) lines.push(line)
  return lines.length ? lines : ["—"]
}
function rounded(ctx: CanvasRenderingContext2D, x:number, y:number, w:number, h:number, radius = 20) {
  const r = Math.min(radius, w/2, h/2)
  ctx.beginPath()
  ctx.moveTo(x+r, y)
  ctx.arcTo(x+w, y, x+w, y+h, r)
  ctx.arcTo(x+w, y+h, x, y+h, r)
  ctx.arcTo(x, y+h, x, y, r)
  ctx.arcTo(x, y, x+w, y, r)
  ctx.closePath()
}
function fillCard(ctx: CanvasRenderingContext2D, x:number, y:number, w:number, h:number, bg = "#FFFFFF") {
  rounded(ctx,x,y,w,h)
  ctx.fillStyle=bg
  ctx.fill()
  ctx.strokeStyle="#E7E2DC"
  ctx.lineWidth=1.5
  ctx.stroke()
}
function write(ctx:CanvasRenderingContext2D, lines:string[], x:number, y:number, leading:number) {
  lines.forEach((line,i) => ctx.fillText(line, x, y+i*leading))
}

export function makeReportCanvases(report: ReportPngData): HTMLCanvasElement[] {
  const rows = report.rows ?? []
  const cols = report.columns ?? []
  const weights = cols.map(c => Math.max(0.1, c.weight ?? 1))
  const total = weights.reduce((a,b)=>a+b,0)
  const widths = weights.map(w => INNER*w/total)
  if (rows.length && (!cols.length || rows.some(row => row.length !== cols.length))) {
    throw Error("Struktur tabel laporan tidak sesuai.")
  }
  const pageCount = Math.max(1, Math.ceil(rows.length / ROWS_PER_PAGE))
  return Array.from({length:pageCount},(_,page)=>{
    const canvas = document.createElement("canvas")
    canvas.width = WIDTH
    canvas.height = 1350
    const ctx = canvas.getContext("2d")
    if (!ctx) throw Error("Canvas tidak tersedia.")
    const chunk = rows.slice(page*ROWS_PER_PAGE,(page+1)*ROWS_PER_PAGE)
    ctx.font = `800 44px ${DISPLAY}`
    const titleLines = wrap(ctx,report.title,INNER)
    ctx.font = `500 26px ${FONT}`
    const subtitleLines = report.subtitle ? wrap(ctx, report.subtitle, INNER) : []
    const headerH = 112 + titleLines.length*55 + subtitleLines.length*34 + 42
    const metrics = page === 0 ? report.summary ?? [] : []
    const metricLayouts: Array<{label:string[],value:string[],height:number}> = metrics.map(item=>{
      const w=(INNER-18)/2
      ctx.font=`600 22px ${FONT}`
      const label=wrap(ctx,item.label,w-44)
      ctx.font=`800 32px ${DISPLAY}`
      const value=wrap(ctx,item.value,w-44)
      return {label,value,height:Math.max(120,36+label.length*28+value.length*40)}
    })
    const metricRowHeights=Array.from({length:Math.ceil(metrics.length/2)},(_,i)=>Math.max(metricLayouts[i*2].height,metricLayouts[i*2+1]?.height??0))
    const metricH=metricRowHeights.reduce((a,b)=>a+b+14,0)
    ctx.font=`700 20px ${FONT}`
    const columnLines=cols.map((c,i)=>wrap(ctx,c.label,widths[i]-28))
    const columnH=cols.length?Math.max(54, ...columnLines.map(l=>l.length*26+24)):0
    const rowLayouts=chunk.map(row=>{
      ctx.font=`600 23px ${FONT}`
      const lines=row.map((v,i)=>wrap(ctx,v,widths[i]-28))
      return {lines,height:Math.max(64,...lines.map(l=>l.length*30+24))}
    })
    const tableH=chunk.length?columnH+rowLayouts.reduce((sum,row)=>sum+row.height,0):0
    ctx.font=`500 21px ${FONT}`
    const noteLines=report.note?wrap(ctx,report.note,INNER-32):[]
    const noteH=noteLines.length?noteLines.length*28+36:0
    const minHeight=headerH+40+metricH+tableH+(tableH?22:0)+noteH+110
    // iOS canvas memory protection: reject extreme content rather than clip.
    if(minHeight>10000) throw Error("Laporan terlalu panjang. Persempit filter untuk membuat PNG.")
    canvas.height=Math.max(1050,minHeight)
    const H=canvas.height
    ctx.fillStyle="#F7F5F0";ctx.fillRect(0,0,WIDTH,H)
    const stripe=ctx.createLinearGradient(0,0,WIDTH,0)
    stripe.addColorStop(0,"#7F1D1D");stripe.addColorStop(.55,"#DC2626");stripe.addColorStop(1,"#D97706")
    ctx.fillStyle=stripe;ctx.fillRect(0,0,WIDTH,14)
    const grad=ctx.createLinearGradient(0,14,WIDTH,headerH)
    grad.addColorStop(0,"#241312");grad.addColorStop(.55,"#3D1212");grad.addColorStop(1,"#1C1917")
    ctx.fillStyle=grad;ctx.fillRect(0,14,WIDTH,headerH-14)
    ctx.fillStyle="#FCD34D";ctx.font=`700 22px ${FONT}`
    ctx.fillText("BACAPASMUIN!  ·  PASKIBRAKA 2027",MARGIN,67)
    ctx.fillStyle="#FFFFFF";ctx.font=`800 44px ${DISPLAY}`
    write(ctx,titleLines,MARGIN,125,55)
    ctx.fillStyle="#D6D3D1";ctx.font=`500 26px ${FONT}`
    write(ctx,subtitleLines,MARGIN,125+titleLines.length*55,34)
    ctx.fillStyle="#D97706";ctx.fillRect(0,headerH-2,WIDTH,2)
    let y=headerH+28
    const metricW=(INNER-18)/2
    metricRowHeights.forEach((height,rowIndex)=>{
      for(let col=0;col<2;col++){
        const layout=metricLayouts[rowIndex*2+col];if(!layout)continue
        const x=MARGIN+col*(metricW+18)
        fillCard(ctx,x,y,metricW,height)
        ctx.fillStyle="#57534E";ctx.font=`600 22px ${FONT}`
        write(ctx,layout.label,x+22,y+33,28)
        ctx.fillStyle="#1C1917";ctx.font=`800 32px ${DISPLAY}`
        write(ctx,layout.value,x+22,y+33+layout.label.length*28+12,40)
      }
      y+=height+14
    })
    if(chunk.length){
      fillCard(ctx,MARGIN,y,INNER,tableH)
      ctx.fillStyle="#EFECE5";ctx.fillRect(MARGIN+1,y+1,INNER-2,columnH)
      ctx.fillStyle="#57534E";ctx.font=`700 20px ${FONT}`
      let x=MARGIN
      columnLines.forEach((lines,i)=>{write(ctx,lines,x+14,y+29,26);x+=widths[i]})
      y+=columnH
      rowLayouts.forEach((row,i)=>{
        if(i%2===1){ctx.fillStyle="#FAF9F7";ctx.fillRect(MARGIN+1,y,INNER-2,row.height)}
        ctx.fillStyle="#EDE9E4";ctx.fillRect(MARGIN+14,y,INNER-28,1)
        ctx.fillStyle="#1C1917";ctx.font=`600 23px ${FONT}`
        let xx=MARGIN
        row.lines.forEach((lines,j)=>{write(ctx,lines,xx+14,y+34,30);xx+=widths[j]})
        y+=row.height
      })
      y+=22
    }
    if(noteLines.length){
      fillCard(ctx,MARGIN,y,INNER,noteH,"#FFFBEB")
      ctx.fillStyle="#92400E";ctx.font=`500 21px ${FONT}`
      write(ctx,noteLines,MARGIN+16,y+30,28)
    }
    ctx.fillStyle="#78716C";ctx.font=`600 19px ${FONT}`
    ctx.fillText(report.privateOnly?"RAHASIA · HANYA PEMBINAAN INTERNAL":"PEMBINAAN INTERNAL · PASKIB.TONTIMUALLIMIN.COM",MARGIN,H-63)
    ctx.fillStyle="#A8A29E";ctx.font=`500 18px ${FONT}`
    ctx.fillText(`Dicetak ${reportDate(new Date().toISOString())} · Halaman ${page+1}/${pageCount}`,MARGIN,H-32)
    return canvas
  })
}

export async function exportReportPng(report: ReportPngData, preferShare=false):Promise<ReportPngOutcome>{
  const canvases=makeReportCanvases(report)
  const blobs=await Promise.all(canvases.map(canvas=>new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error("Gagal membuat gambar PNG.")),"image/png"))))
  const stem=report.filename.toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"") || "laporan"
  const files=blobs.map((blob,i)=>new File([blob],`${stem}${blobs.length>1?`-${i+1}`:""}.png`,{type:"image/png"}))
  if(preferShare&&!report.privateOnly&&typeof navigator!=="undefined"&&navigator.share){
    try{
      if(!navigator.canShare||navigator.canShare({files})){
        await navigator.share({title:`${report.title} — BACAPASMUIN!`,files})
        return {status:"shared",pages:files.length}
      }
    }catch(error){
      if(error instanceof Error&&error.name==="AbortError")return {status:"cancelled",pages:files.length}
    }
  }
  files.forEach(file=>{
    const url=URL.createObjectURL(file)
    const link=document.createElement("a")
    link.href=url;link.download=file.name;document.body.appendChild(link)
    link.click();link.remove()
    window.setTimeout(()=>URL.revokeObjectURL(url),3000)
  })
  return {status:"downloaded",pages:files.length}
}

/** Only known exercise values, never free-text notes or medical details. */
export function reportExerciseValue(value: string | null | undefined): string {
  if (!value) return "Belum dicatat"
  const text=value.trim()
  if (text.toUpperCase()==="DNF") return "DNF"
  return /^\d[\d.,]*\s*(?:m|meter|km|kali|x|detik|dtk|s|menit|repetisi|rep)?$/i.test(text) ? text : "Belum dicatat"
}

export function canExportNamedReport(role: string): boolean {
  return role === "admin" || role === "coach"
}

export function canExportMedicalReport(role: string, owner: boolean): boolean {
  return role === "admin" || role === "coach" || role === "medical" || (role === "candidate" && owner)
}
