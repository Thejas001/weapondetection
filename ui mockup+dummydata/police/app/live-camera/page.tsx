"use client"
import { useState } from "react"
import Sidebar from "@/components/Sidebar"

const cameras = [
  {id:1,name:"Camera 1",location:"Main Street Entrance",area:"Downtown",status:"Online"},
  {id:2,name:"Camera 2",location:"Shopping Center",area:"Main Plaza",status:"Online"},
  {id:3,name:"Camera 3",location:"Downtown",area:"Avenue B",status:"Online"},
  {id:4,name:"Camera 4",location:"Park Area North",area:"Park North Gate",status:"Offline"},
  {id:5,name:"Camera 5",location:"Parking Lot Zone C",area:"Parking Lot",status:"Online"},
  {id:6,name:"Camera 6",location:"Street Corner",area:"East Side",status:"Online"},
]

export default function LiveCameraPage() {
  const [selected, setSelected] = useState(cameras[0])

  return (
    <div style={{display:"flex",minHeight:"100vh",background:"#0a0a0f",fontFamily:"Inter,system-ui,sans-serif",color:"#fff"}}>
      <Sidebar activePath="/live-camera" />
      <div style={{flex:1,overflow:"auto",padding:"2rem"}}>
        <h1 style={{fontSize:"1.6rem",fontWeight:"700",marginBottom:"0.3rem"}}>Live Monitoring</h1>
        <p style={{color:"#94a3b8",marginBottom:"2rem",fontSize:"0.9rem"}}>Real-time camera feed (read-only)</p>

        <div style={{display:"grid",gridTemplateColumns:"1fr 340px",gap:"1.5rem"}}>
          <div style={{background:"#111318",border:"1px solid #1e2433",borderRadius:"12px",overflow:"hidden"}}>
            <div style={{background:"#000",aspectRatio:"16/9",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:"1rem",position:"relative",minHeight:"300px"}}>
              <div style={{position:"absolute",top:"1rem",left:"1rem",display:"flex",alignItems:"center",gap:"8px"}}>
                <div style={{background:"rgba(0,0,0,0.7)",borderRadius:"6px",padding:"0.3rem 0.8rem",fontSize:"0.82rem",fontWeight:"600"}}>{selected.location} - {selected.area}</div>
                <div style={{background:"rgba(34,197,94,0.2)",border:"1px solid rgba(34,197,94,0.4)",borderRadius:"999px",padding:"0.2rem 0.7rem",fontSize:"0.75rem",fontWeight:"600",color:"#22c55e"}}>● Online</div>
              </div>
              <div style={{color:"#374151",fontSize:"4rem"}}>📷</div>
              <div style={{color:"#6b7280",fontSize:"0.9rem",fontWeight:"600"}}>Live Feed - {selected.name}</div>
              <div style={{color:"#4b5563",fontSize:"0.8rem"}}>1920x1080 @ 30fps</div>
            </div>
            <div style={{padding:"1rem 1.5rem",borderTop:"1px solid #1e2433",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div>
                <div style={{fontWeight:"600",fontSize:"0.95rem"}}>{selected.name}</div>
                <div style={{color:"#94a3b8",fontSize:"0.82rem"}}>{selected.location}</div>
              </div>
              <span style={{color:"#22c55e",fontSize:"0.82rem",fontWeight:"600"}}>● Online</span>
            </div>
          </div>

          <div style={{background:"#111318",border:"1px solid #1e2433",borderRadius:"12px",padding:"1.5rem"}}>
            <div style={{fontWeight:"600",marginBottom:"0.3rem"}}>Available Cameras</div>
            <div style={{color:"#94a3b8",fontSize:"0.82rem",marginBottom:"1rem"}}>{cameras.length} cameras</div>
            <div style={{display:"flex",flexDirection:"column",gap:"0.75rem"}}>
              {cameras.map(cam=>(
                <div key={cam.id} onClick={()=>setSelected(cam)}
                  style={{background:selected.id===cam.id?"rgba(37,99,235,0.1)":"#0a0a0f",border:`1px solid ${selected.id===cam.id?"#2563eb":"#1e2433"}`,borderRadius:"8px",padding:"0.85rem",cursor:"pointer",transition:"all 0.2s"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"0.25rem"}}>
                    <span style={{fontWeight:"600",fontSize:"0.88rem"}}>{cam.name}</span>
                    <span style={{color:cam.status==="Online"?"#22c55e":"#ef4444",fontSize:"0.75rem",fontWeight:"600"}}>● {cam.status}</span>
                  </div>
                  <div style={{color:"#64748b",fontSize:"0.78rem"}}>{cam.location}</div>
                  <div style={{color:"#4b5563",fontSize:"0.75rem"}}>{cam.area}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
