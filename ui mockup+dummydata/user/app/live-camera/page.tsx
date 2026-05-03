"use client"
import { useState } from "react"
import Sidebar from "@/components/Sidebar"

export default function LiveCamera() {
  const [streaming, setStreaming] = useState(false)

  return (
    <div style={{display:"flex",minHeight:"100vh",background:"#0a0a0f",fontFamily:"Inter,system-ui,sans-serif",color:"#fff"}}>
      <Sidebar activePath="/live-camera" />
      <div style={{flex:1,padding:"2rem",overflow:"auto"}}>
        <h1 style={{fontSize:"1.6rem",fontWeight:"700",marginBottom:"0.3rem"}}>Live Camera</h1>
        <p style={{color:"#94a3b8",marginBottom:"2rem",fontSize:"0.9rem"}}>Real-time weapon detection feed</p>

        <div style={{background:"#111318",border:"1px solid #1e2433",borderRadius:"12px",padding:"1.5rem"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1rem"}}>
            <span style={{fontWeight:"600"}}>Live Feed</span>
            <span style={{color:streaming?"#22c55e":"#94a3b8",fontSize:"0.85rem",fontWeight:"600"}}>
              ● {streaming?"Live":"Stopped"}
            </span>
          </div>

          {streaming ? (
            <img src={`http://${window.location.hostname}:5000/video_feed`} alt="Live feed"
              style={{width:"100%",maxHeight:"500px",objectFit:"contain",borderRadius:"8px",background:"#000"}}/>
          ) : (
            <div style={{height:"400px",background:"#0a0a0f",border:"1px solid #1e2433",borderRadius:"8px",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",color:"#94a3b8"}}>
              <div style={{fontSize:"3rem",marginBottom:"1rem"}}>📷</div>
              <div style={{fontWeight:"600",marginBottom:"0.5rem"}}>Camera Feed Stopped</div>
              <div style={{fontSize:"0.85rem"}}>Click Start to begin live detection</div>
            </div>
          )}

          <div style={{marginTop:"1rem",display:"flex",gap:"1rem"}}>
            <button onClick={()=>setStreaming(true)} disabled={streaming}
              style={{padding:"0.72rem 1.5rem",background:streaming?"#374151":"#22c55e",color:"#fff",border:"none",borderRadius:"8px",cursor:streaming?"not-allowed":"pointer",fontWeight:"600",fontSize:"0.9rem"}}>
              ▶ Start
            </button>
            <button onClick={()=>setStreaming(false)} disabled={!streaming}
              style={{padding:"0.72rem 1.5rem",background:!streaming?"#374151":"#ef4444",color:"#fff",border:"none",borderRadius:"8px",cursor:!streaming?"not-allowed":"pointer",fontWeight:"600",fontSize:"0.9rem"}}>
              ■ Stop
            </button>
          </div>
        </div>

        <div style={{marginTop:"1.5rem",background:"#111318",border:"1px solid #1e2433",borderRadius:"12px",padding:"1.5rem"}}>
          <div style={{fontWeight:"600",marginBottom:"0.75rem"}}>Stream Info</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"1rem"}}>
            {[["Source","Flask /video_feed"],["Resolution","Live Stream"],["Status",streaming?"Active":"Inactive"]].map(([l,v])=>(
              <div key={l} style={{background:"#0a0a0f",borderRadius:"8px",padding:"0.75rem"}}>
                <div style={{color:"#64748b",fontSize:"0.75rem",marginBottom:"0.25rem"}}>{l}</div>
                <div style={{fontWeight:"600",fontSize:"0.9rem"}}>{v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
