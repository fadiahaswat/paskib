import { createServer } from "vite"
import { createRequire } from "node:module"
import { writeFile } from "node:fs/promises"
import assert from "node:assert/strict"
const require = createRequire(import.meta.url)
const server=await createServer({server:{middlewareMode:true,hmr:false,watch:null},appType:"custom",logLevel:"silent"})
// Native Canvas is optional in the developer/test environment. The application
// uses the device browser Canvas and has no additional runtime dependency.
let createCanvas
try { ({createCanvas}=require("@napi-rs/canvas")) } catch {}
try{
 const {makeReportCanvases,exportReportPng,reportExerciseValue,reportScore,canExportMedicalReport,canExportNamedReport}=await server.ssrLoadModule("/src/lib/reportPng.ts")
 assert.equal(reportScore(null),"Belum dinilai")
 assert.equal(reportScore(0),"0/100")
 assert.equal(reportExerciseValue("2.500 m"),"2.500 m")
 assert.equal(reportExerciseValue("DNF"),"DNF")
 assert.equal(reportExerciseValue("catatan kondisi kesehatan pribadi"),"Belum dicatat")
 assert.equal(canExportMedicalReport("candidate",false),false)
 assert.equal(canExportMedicalReport("candidate",true),true)
 assert.equal(canExportMedicalReport("judge",false),false)
 assert.equal(canExportMedicalReport("medical",false),true)
 assert.equal(canExportNamedReport("candidate"),false)
 assert.equal(canExportNamedReport("coach"),true)
 const drawLog=[]
 const downloads=[]
 let shareCount=0
 let outputCanvases=[]
 const nativeFills=[]
 const createFakeCanvas=()=>{
   const ctx={font:"23px sans-serif",fillStyle:"",strokeStyle:"",lineWidth:1,
     measureText:(text)=>({width:String(text).length*13}),
     beginPath(){},moveTo(){},arcTo(){},closePath(){},fill(){},stroke(){},fillRect(){},
     createLinearGradient:()=>({addColorStop(){}}),
     fillText(text,x,y){drawLog.push({text,x,y})},
   }
   return {width:1080,height:1350,getContext:()=>ctx,toBlob:cb=>cb(new Blob([new Uint8Array([137,80,78,71])],{type:"image/png"}))}
 }
 globalThis.document={
  createElement(tag){if(tag==="canvas"){
    const canvas=createCanvas?createCanvas(1080,1350):createFakeCanvas()
    if(createCanvas){
      const ctx=canvas.getContext("2d"), original=ctx.fillText.bind(ctx)
      ctx.fillText=(text,x,y,...args)=>{drawLog.push({text:String(text),x,y});nativeFills.push({text:String(text),x,y,width:ctx.measureText(String(text)).width,canvas});return original(text,x,y,...args)}
    }
    outputCanvases.push(canvas);return canvas
   }return {href:"",download:"",click(){downloads.push(this.download)},remove(){}}
  },body:{appendChild(){}}
 }
 globalThis.window={setTimeout:(callback)=>{callback();return 0}}
 Object.defineProperty(globalThis,"navigator",{configurable:true,value:{canShare:()=>true,share:async()=>{shareCount++}}})
 const report={layout:"individual",title:"Rapor perkembangan santri",subtitle:"SANTRI SIMULASI NAMA PANJANG",identityDetail:"TEST-001 · Ringkasan hasil pembinaan",status:"5 DARI 8 TAHAP TUNTAS",filename:"rapor-uji",summary:[{label:"Tahap tuntas",value:"5/8",tone:"gold"},{label:"Berkas lengkap",value:"6/6",tone:"green"}],bars:[{label:"CAT PIP",value:64,target:70},{label:"CAT TIU",value:82,target:70},{label:"PBB",value:92.5,target:80},{label:"Samapta",value:88}],columns:[{label:"Parameter",weight:1.5},{label:"Hasil tercatat",weight:1.1},{label:"Konversi"}],rows:[[{text:"Lari 12 menit",subtext:"Target 3.000 m",emphasis:true},"2.800 m",{text:"88/100",tone:"green",pill:true}],[{text:"Push-up",subtext:"Target 45 kali",emphasis:true},"42 kali",{text:"93/100",tone:"green",pill:true}]],note:"Ringkasan pembinaan, bukan keputusan seleksi resmi."}
 const images=makeReportCanvases(report)
 assert.equal(images.length,1);assert.equal(images[0].width,1080)
 if(createCanvas){const png=images[0].toBuffer("image/png");assert.equal(png.subarray(1,4).toString(),"PNG");if(process.env.PNG_PREVIEW_DIR)await writeFile(process.env.PNG_PREVIEW_DIR+"/rapor-simulasi.png",png)}
 const group={layout:"table",title:"Rekap peringkat sementara",subtitle:"8 santri simulasi · hasil pembinaan",filename:"peringkat-uji",columns:[{label:"#",weight:.4},{label:"Nama santri",weight:3},{label:"Nilai",weight:1}],rows:Array.from({length:8},(_,i)=>[{text:String(i+1),tone:i<3?"gold":"neutral",emphasis:true},{text:`SANTRI SIMULASI ${i+1}${i===2?" DENGAN NAMA PANJANG":""}`,subtext:`TEST-00${i+1}`,emphasis:true},{text:`${92-i*3}/100`,tone:i<3?"gold":"blue",pill:true,emphasis:true}]),note:"Peringkat sementara dari hasil yang tercatat."}
 const recap=makeReportCanvases(group)
 if(createCanvas&&process.env.PNG_PREVIEW_DIR)await writeFile(process.env.PNG_PREVIEW_DIR+"/rekap-simulasi.png",recap[0].toBuffer("image/png"))
 const long={...group,title:"Rekap peringkat sementara",subtitle:"Skenario 41 peserta sintetis",rows:Array.from({length:41},(_,i)=>[String(i+1),`Peserta Simulasi ${i+1} Nama Panjang`,"88/100"])}
 const pages=makeReportCanvases(long)
 assert.equal(pages.length,3)
 assert(drawLog.some(row=>row.text.includes("41")))
 assert(drawLog.some(row=>row.text.includes("3/3")))
 makeReportCanvases({title:"Skrining internal",subtitle:"0000000000000000",filename:"priv",privateOnly:true,summary:[{label:"Riwayat",value:"2"}]})
 assert(!drawLog.some(v=>v.text.includes("0000000000000000")))
 assert(drawLog.some(v=>v.text.includes("[disamarkan]")))
 const confidential=await exportReportPng({...report,privateOnly:true,filename:"internal"},true)
 assert.equal(confidential.status,"downloaded")
 assert.equal(shareCount,0)
 assert.equal(downloads[0],"internal.png")
 const shared=await exportReportPng(report,true)
 assert.equal(shared.status,"shared")
 assert.equal(shareCount,1)
 if(createCanvas){
   nativeFills.forEach(({text,x,y,width,canvas})=>{assert(x>=0&&x+width<=canvas.width+1,`overflow x: ${text}`);assert(y>=0&&y<=canvas.height,`overflow y: ${text}`)})
 }
 console.log("PASS scoring, role gates, NIK masking, 41-row pagination, private-download-only, normal share and PNG rendering",createCanvas?"(native canvas)":"(mock canvas)")
}finally{await server.close()}
