"use client"
import {useState,useEffect} from "react"
import Sidebar from "@/components/Sidebar"
import TopBar from "@/components/TopBar"

export default function DetectionsPage() {
  const [items,setItems] = useState<any[]>([])
  const [loading,setLoading] = useState(true)
  const [search,setSearch] = useState("")
  useEffect(()=>{
    fetch(`http://${window.location.hostname}:5000/api/detections`, {credentials:"include"})
    .then(r=>r.json()).then(d=>{setItems(Array.isArray(d)?d:[]);setLoading(false)}).catch(()=>setLoading(false))
  },[])
  const filtered = items.filter(d=>!search||(d.weapon_type||d.source_type||"").toLowerCase().includes(search.toLowerCase())||(d.location||d.source_filename||"").toLowerCase().includes(search.toLowerCase()))
  return (
    <div style={{display:"flex",minHeight:"100vh",background:"#0d1117",fontFamily:"Inter,system-ui,sans-serif",color:"#fff"}}>
      <Sidebar active="/detections" />
      <div style={{flex:1,overflow:"auto"}}>
        <TopBar title="Detection Logs" />
        <div style={{padding:"2rem"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"2rem"}}>
            <div>
              <h1 style={{fontSize:"1.5rem",fontWeight:"700",marginBottom:"0.3rem"}}>Detection Logs</h1>
              <p style={{color:"#94a3b8",fontSize:"0.9rem"}}>All weapon detection events from AI engine</p>
            </div>
            <button style={{padding:"0.6rem 1.2rem",background:"#1d4ed8",color:"#fff",border:"none",borderRadius:"8px",cursor:"pointer",fontWeight:"600",fontSize:"0.85rem"}}>⬇ Export CSV</button>
          </div>
          <div style={{background:"#161b22",border:"1px solid #1e2433",borderRadius:"12px",padding:"1rem",marginBottom:"1.5rem"}}>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by weapon type or source..."
              style={{width:"100%",padding:"0.65rem 0.9rem",background:"#0d1117",border:"1px solid #1e2433",borderRadius:"8px",color:"#fff",fontSize:"0.9rem",outline:"none",boxSizing:"border-box" as any}}/>
          </div>
          {loading&&<div style={{color:"#94a3b8",textAlign:"center",padding:"3rem"}}>Loading detections...</div>}
          {!loading&&filtered.length===0&&(
            <div style={{background:"#161b22",border:"1px solid #1e2433",borderRadius:"12px",padding:"4rem",textAlign:"center"}}>
              <div style={{fontSize:"3rem",marginBottom:"1rem"}}>🔍</div>
              <div style={{fontWeight:"700",fontSize:"1.1rem",marginBottom:"0.5rem"}}>No Detections Yet</div>
              <div style={{color:"#94a3b8",fontSize:"0.88rem"}}>Detection records will appear here after users run image or video scans</div>
            </div>
          )}
          {filtered.length>0&&(
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem"}}>
              {filtered.map((d:any,i:number)=>(
                <div key={i} style={{background:"#161b22",border:"1px solid #1e2433",borderLeft:"4px solid #ef4444",borderRadius:"12px",padding:"1.25rem"}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:"0.5rem"}}>
                    <span style={{fontWeight:"700",fontSize:"0.95rem"}}>🔍 {d.weapon_type||d.source_type||"Detection"}</span>
                    <span style={{background:d.detected?"rgba(239,68,68,0.15)":"rgba(34,197,94,0.1)",color:d.detected?"#ef4444":"#22c55e",borderRadius:"999px",padding:"0.15rem 0.5rem",fontSize:"0.72rem",fontWeight:"700"}}>{d.detected?"Found":"Clear"}</span>
                  </div>
                  <div style={{color:"#94a3b8",fontSize:"0.85rem",marginBottom:"0.25rem"}}>{d.source_filename||d.location||"—"}</div>
                  <div style={{color:"#4b5563",fontSize:"0.75rem",marginBottom:"0.75rem"}}>{(d.created_at||d.timestamp||"").split("T")[0]||""} · {d.detection_count??0} detections · User: {d.username||"—"}</div>
                  <div style={{display:"flex",gap:"0.5rem"}}>
                    <button style={{padding:"0.35rem 0.75rem",background:"#1d4ed8",color:"#fff",border:"none",borderRadius:"6px",cursor:"pointer",fontSize:"0.78rem",fontWeight:"600"}}>View</button>
                    <button style={{padding:"0.35rem 0.75rem",background:"transparent",border:"1px solid #1e2433",color:"#94a3b8",borderRadius:"6px",cursor:"pointer",fontSize:"0.78rem"}}>⬇ Download</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
