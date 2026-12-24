import { useState } from "react"
import { ImageDown, Share2 } from "lucide-react"
import { Button } from "./ui"
import { useApp } from "../context/AppContext"
import { exportReportPng, type ReportPngData } from "../lib/reportPng"

export function ReportPngButton({ report, disabled=false, label }: { report: ReportPngData; disabled?: boolean; label?: string }) {
  const { showToast }=useApp()
  const [busy,setBusy]=useState(false)
  async function run(share:boolean) {
    if(busy||disabled)return
    setBusy(true)
    try{
      const result=await exportReportPng(report,share)
      if(result.status==="shared")showToast("PNG dibagikan melalui menu perangkat.","success")
      if(result.status==="downloaded")showToast(result.pages>1?`${result.pages} halaman PNG disiapkan untuk diunduh.`:"PNG siap diunduh.","success")
    }catch{
      showToast("Gagal membuat PNG. Coba lagi atau persempit filter laporan.","warning")
    }finally{setBusy(false)}
  }
  return <div className="flex min-w-0 flex-wrap items-center gap-1.5 print:hidden">
    <Button type="button" size="sm" variant="secondary" loading={busy} disabled={disabled} onClick={()=>void run(false)} title={report.privateOnly?"Unduh ringkasan rahasia untuk pihak yang berwenang": "Unduh PNG laporan"}>
      <ImageDown className="size-4 shrink-0 text-red-700" /> {label??(report.privateOnly?"PNG internal":"Unduh PNG")}
    </Button>
    {!report.privateOnly&&<Button type="button" size="sm" variant="ghost" disabled={disabled||busy} onClick={()=>void run(true)} aria-label="Bagikan PNG" title="Bagikan PNG"><Share2 className="size-4" /><span className="hidden sm:inline">Bagikan</span></Button>}
  </div>
}
