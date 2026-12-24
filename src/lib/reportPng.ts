/** Native, offline PNG reports. Only explicit report fields are rendered. */
export type ReportTone = "neutral"|"red"|"gold"|"green"|"blue"
export type ReportCell = string | { text: string; subtext?: string; tone?: ReportTone; emphasis?: boolean; pill?: boolean }
export type ReportBar = { label:string; value:number|null|undefined; max?:number; target?:number; targetLabel?:string }
export type ReportPngData = {
  layout?: "individual"|"table"
  identityDetail?: string
  status?: string
  bars?: ReportBar[]
  title: string
  subtitle?: string
  filename: string
  summary?: Array<{ label: string; value: string; tone?: ReportTone; detail?: string }>
  columns?: Array<{ label: string; weight?: number }>
  rows?: ReportCell[][]
  note?: string
  /** Medical and other restricted reports are download-only. */
  privateOnly?: boolean
}

export type ReportPngOutcome = { status: "shared" | "downloaded" | "cancelled"; pages: number }

const WIDTH = 1080
const MARGIN = 64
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
  if (rows.length && (!cols.length || rows.some(row => row.length !== cols.length))) throw Error("Struktur tabel laporan tidak sesuai.")
  const pages = Math.max(1,Math.ceil(rows.length/ROWS_PER_PAGE))
  const personal = report.layout === "individual"
  const palette: Record<ReportTone,{ink:string; tint:string; border:string; stripe:string}> = {
    neutral:{ink:"#302A27",tint:"#F1EFEA",border:"#DDD8D0",stripe:"#78716C"},
    red:{ink:"#B91C1C",tint:"#FEF2F2",border:"#FECACA",stripe:"#DC2626"},
    gold:{ink:"#A4510A",tint:"#FFF3CD",border:"#EBCB99",stripe:"#D97706"},
    green:{ink:"#047857",tint:"#E7F7EE",border:"#BBE4CF",stripe:"#059669"},
    blue:{ink:"#1D4ED8",tint:"#EFF6FF",border:"#BFDBFE",stripe:"#2563EB"},
  }
  return Array.from({length:pages},(_,page)=>{
    const canvas=document.createElement("canvas")
    canvas.width=WIDTH;canvas.height=1350
    const ctx=canvas.getContext("2d")
    if(!ctx)throw Error("Canvas tidak tersedia.")
    const chunk=rows.slice(page*ROWS_PER_PAGE,(page+1)*ROWS_PER_PAGE)
    const font=(weight:number,size:number,family=FONT)=>{ctx.font=`${weight} ${size}px ${family}`}
    // Header hierarchy matches the CAT card: report label, brand, institution.
    font(700,22)
    const kicker=wrap(ctx,report.title.toLocaleUpperCase("id-ID"),INNER)
    font(500,25)
    const groupSub=(!personal&&report.subtitle)?wrap(ctx,report.subtitle,INNER):[]
    const status=personal&&page===0?(report.status??(report.privateOnly?"RAHASIA · PEMBINAAN INTERNAL":undefined)):undefined
    const headerH=(personal?232:220)+(kicker.length-1)*30+Math.max(0,groupSub.length-1)*33+(status?66:0)
    const identity=personal&&page===0&&report.subtitle?report.subtitle:null
    font(800,39,DISPLAY)
    const identityLines=identity?wrap(ctx,identity,INNER-70):[]
    font(500,23)
    const identityMeta=identity&&report.identityDetail?wrap(ctx,report.identityDetail,INNER-70):[]
    const identityH=identity?Math.max(146,74+identityLines.length*48+identityMeta.length*28):0
    const metrics=page===0?report.summary??[]:[]
    const metricW=(INNER-24)/2
    const metricLayouts=metrics.map(item=>{
      font(700,22)
      const label=wrap(ctx,item.label.toLocaleUpperCase("id-ID"),metricW-62)
      font(800,52,DISPLAY)
      const value=wrap(ctx,item.value,metricW-62)
      font(500,21)
      const detail=item.detail?wrap(ctx,item.detail,metricW-62):[]
      return {label,value,detail,height:Math.max(166,54+label.length*28+value.length*62+detail.length*27)}
    })
    const metricHeights=Array.from({length:Math.ceil(metrics.length/2)},(_,i)=>Math.max(metricLayouts[i*2].height,metricLayouts[i*2+1]?.height??0))
    const metricsH=metricHeights.reduce((a,b)=>a+b+20,0)
    const bars=page===0?report.bars??[]:[]
    font(700,24)
    const barLayouts=bars.map(bar=>{
      const labelLines=wrap(ctx,bar.label,INNER-310)
      return {bar,labelLines,height:Math.max(86,labelLines.length*29+55)}
    })
    const barsH=bars.length?68+barLayouts.reduce((sum,item)=>sum+item.height,0):0
    font(800,18)
    const columnLines=cols.map((c,i)=>wrap(ctx,c.label.toLocaleUpperCase("id-ID"),widths[i]-28))
    const columnH=cols.length?Math.max(57,...columnLines.map(v=>v.length*23+26)):0
    const rowLayouts=chunk.map(row=>{
      const cells=row.map((raw,i)=>{
        const cell=typeof raw==="string"?{text:raw}:raw
        font(cell.emphasis||cell.tone?800:600,23,cell.emphasis?DISPLAY:FONT)
        const lines=wrap(ctx,cell.text,widths[i]-(cell.pill?54:28))
        font(500,18)
        const sub=cell.subtext?wrap(ctx,cell.subtext,widths[i]-28):[]
        return {cell,lines,sub,height:lines.length*30+sub.length*24+(sub.length?5:0)+25}
      })
      return {cells,height:Math.max(68,...cells.map(c=>c.height))}
    })
    const tableH=chunk.length?columnH+rowLayouts.reduce((sum,row)=>sum+row.height,0):0
    font(500,20)
    const noteLines=report.note?wrap(ctx,report.note,INNER-38):[]
    const noteH=noteLines.length?noteLines.length*27+34:0
    const minHeight=headerH+36+(identityH?identityH+26:0)+metricsH+(barsH?barsH+24:0)+(tableH?tableH+22:0)+noteH+91
    if(minHeight>10000)throw Error("Laporan terlalu panjang. Persempit filter untuk membuat PNG.")
    canvas.height=Math.max(personal?1350:820,minHeight)
    const H=canvas.height
    ctx.fillStyle="#F7F5F0";ctx.fillRect(0,0,WIDTH,H)
    const stripe=ctx.createLinearGradient(0,0,WIDTH,0)
    stripe.addColorStop(0,"#7F1D1D");stripe.addColorStop(.55,"#DC2626");stripe.addColorStop(1,"#D97706")
    ctx.fillStyle=stripe;ctx.fillRect(0,0,WIDTH,14)
    const grad=ctx.createLinearGradient(0,14,WIDTH,headerH)
    grad.addColorStop(0,"#241312");grad.addColorStop(.55,"#3D1212");grad.addColorStop(1,"#1C1917")
    ctx.fillStyle=grad;ctx.fillRect(0,14,WIDTH,headerH-14)
    ctx.fillStyle="#FCD34D";font(700,22)
    write(ctx,kicker,MARGIN,74,30)
    const brandY=74+kicker.length*30+38
    ctx.fillStyle="#FFFFFF";font(800,personal?52:44,DISPLAY)
    ctx.fillText(personal?"BACAPASMUIN!":"BACAPASMUIN! — Paskibraka 2027",MARGIN,brandY)
    ctx.fillStyle="#E7E2DD";font(500,25)
    if(personal)ctx.fillText("Madrasah Mu’allimin Muhammadiyah Yogyakarta",MARGIN,brandY+43)
    else write(ctx,groupSub.length?groupSub:["Madrasah Mu’allimin Muhammadiyah Yogyakarta"],MARGIN,brandY+42,33)
    if(status){
      font(700,19)
      const safe=wrap(ctx,status.toLocaleUpperCase("id-ID"),INNER-42)
      const sw=Math.min(INNER,Math.max(...safe.map(t=>ctx.measureText(t).width))+42)
      rounded(ctx,MARGIN,headerH-61,sw,44,22)
      ctx.fillStyle="#4B2D16";ctx.fill();ctx.strokeStyle="#9C762C";ctx.lineWidth=2;ctx.stroke()
      ctx.fillStyle="#FDE68A";write(ctx,safe.slice(0,1),MARGIN+21,headerH-33,22)
    }
    ctx.fillStyle="#BF8A32";ctx.fillRect(0,headerH-2,WIDTH,2)
    let y=headerH+32
    // Identity stays separate from the institutional masthead.
    if(identity){
      fillCard(ctx,MARGIN,y,INNER,identityH)
      ctx.fillStyle="#78716C";font(700,20)
      ctx.fillText(report.privateOnly?"IDENTIFIKASI INTERNAL":"PESERTA / SANTRI",MARGIN+34,y+36)
      ctx.fillStyle="#1C1917";font(800,39,DISPLAY)
      write(ctx,identityLines,MARGIN+34,y+91,48)
      ctx.fillStyle="#57534E";font(500,23)
      write(ctx,identityMeta,MARGIN+34,y+91+identityLines.length*48-8,28)
      y+=identityH+26
    }
    // Key figures, each with a semantic stripe and large score.
    metricHeights.forEach((height,rowIndex)=>{
      for(let col=0;col<2;col++){
        const index=rowIndex*2+col;const layout=metricLayouts[index];if(!layout)continue
        const item=metrics[index];const tone=palette[item.tone??"neutral"]
        const x=MARGIN+col*(metricW+24)
        fillCard(ctx,x,y,metricW,height,item.tone==="gold"?"#FFFCF3":"#FFFFFF")
        rounded(ctx,x,y,metricW,9,4);ctx.fillStyle=tone.stripe;ctx.fill()
        ctx.fillStyle=tone.ink;font(700,22)
        write(ctx,layout.label,x+26,y+42,28)
        ctx.fillStyle=tone.ink;font(800,52,DISPLAY)
        write(ctx,layout.value,x+26,y+42+layout.label.length*28+35,62)
        ctx.fillStyle="#78716C";font(500,21)
        write(ctx,layout.detail,x+26,y+42+layout.label.length*28+35+layout.value.length*62-26,27)
      }
      y+=height+20
    })
    // Target markers only when an actual configured/reference target is provided.
    if(bars.length){
      fillCard(ctx,MARGIN,y,INNER,barsH)
      ctx.fillStyle="#57534E";font(700,19)
      ctx.fillText("CAPAIAN & TARGET PEMBINAAN",MARGIN+30,y+33)
      let by=y+58
      barLayouts.forEach(({bar,labelLines,height})=>{
        const valid=typeof bar.value==="number"&&Number.isFinite(bar.value)
        const max=bar.max??100
        const target=bar.target
        const tone=palette[valid?(target!==undefined?(bar.value!>=target?"green":"red"):"blue"):"neutral"]
        ctx.fillStyle="#1C1917";font(700,24)
        write(ctx,labelLines,MARGIN+30,by+20,29)
        font(800,24,DISPLAY)
        const valueText=valid?`${Math.round(bar.value!*10)/10} / ${max}${target!==undefined?` · ${bar.targetLabel??"Target"} ${target}`:""}`:"Belum dinilai"
        ctx.fillStyle=tone.ink
        const valueWidth=ctx.measureText(valueText).width
        ctx.fillText(valueText,WIDTH-MARGIN-30-valueWidth,by+20)
        const trackX=MARGIN+30,trackY=by+labelLines.length*29+12,trackW=INNER-60
        rounded(ctx,trackX,trackY,trackW,18,9);ctx.fillStyle="#EBE8E2";ctx.fill()
        if(valid){const filled=Math.max(0,Math.min(trackW,trackW*bar.value!/max));if(filled>0){rounded(ctx,trackX,trackY,filled,18,9);ctx.fillStyle=tone.stripe;ctx.fill()}}
        if(target!==undefined&&target>=0&&target<=max){ctx.fillStyle="#292524";ctx.fillRect(trackX+trackW*target/max-2,trackY-4,4,26)}
        by+=height
      })
      y+=barsH+24
    }
    // Recap table: full names (wrapped), optional sublines, pills only when semantic.
    if(chunk.length){
      fillCard(ctx,MARGIN,y,INNER,tableH)
      ctx.fillStyle="#EEEAE4";rounded(ctx,MARGIN+1,y+1,INNER-2,columnH-1,18);ctx.fill();ctx.fillRect(MARGIN+1,y+columnH/2,INNER-2,columnH/2)
      ctx.fillStyle="#57534E";font(800,18)
      let x=MARGIN
      columnLines.forEach((lines,i)=>{write(ctx,lines,x+14,y+30,23);x+=widths[i]})
      y+=columnH
      rowLayouts.forEach((row,i)=>{
        ctx.fillStyle="#E9E5DE";ctx.fillRect(MARGIN+18,y,INNER-36,1)
        let xx=MARGIN
        row.cells.forEach(({cell,lines,sub},j)=>{
          const tone=cell.tone?palette[cell.tone]:null
          const th=lines.length*30+14
          if(cell.pill&&tone){rounded(ctx,xx+12,y+(row.height-th)/2,widths[j]-24,th,12);ctx.fillStyle=tone.tint;ctx.fill()}
          ctx.fillStyle=tone?.ink??"#1C1917"
          font(cell.emphasis||cell.tone?800:600,23,cell.emphasis?DISPLAY:FONT)
          const baseline=cell.pill?y+(row.height-th)/2+29:y+33
          write(ctx,lines,xx+(cell.pill?24:14),baseline,30)
          ctx.fillStyle="#78716C";font(500,18)
          write(ctx,sub,xx+14,y+33+lines.length*30-4,24)
          xx+=widths[j]
        })
        y+=row.height
      })
      y+=22
    }
    if(noteLines.length){
      fillCard(ctx,MARGIN,y,INNER,noteH,"#FFFBEB")
      ctx.fillStyle="#92400E";font(500,20)
      write(ctx,noteLines,MARGIN+19,y+28,27)
    }
    ctx.fillStyle="#78716C";font(600,18)
    ctx.fillText(report.privateOnly?"RAHASIA · PEMBINAAN INTERNAL":"paskib.tontimuallimin.com · Pembinaan internal",MARGIN,H-39)
    const footer=`Dicetak ${reportDate(new Date().toISOString())} · ${page+1}/${pages}`
    const footerW=ctx.measureText(footer).width
    ctx.fillText(footer,WIDTH-MARGIN-footerW,H-39)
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

/** Threshold tones are supplied only when the existing report has a known target. */
export function reportScoreCell(value:number|null|undefined,target?:number): ReportCell {
  const valid=typeof value==="number"&&Number.isFinite(value)
  return {text:reportScore(value),tone:valid?(target===undefined?"blue":value!>=target?"green":"red"):"neutral",emphasis:valid,pill:valid}
}
export function reportScoreTone(value:number|null|undefined,target?:number):ReportTone {
  return typeof value==="number"&&Number.isFinite(value)?(target===undefined?"blue":value>=target?"green":"red"):"neutral"
}
