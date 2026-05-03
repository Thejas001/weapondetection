"use client"
import Sidebar from "@/components/Sidebar"
import TopBar from "@/components/TopBar"

const cameras = [
  {id:1,name:"Camera 1",location:"Main Entrance",area:"Zone A",status:"Online",fps:30,res:"1080p"},
  {id:2,name:"Camera 2",location:"Parking Lot",area:"Zone B",status:"Online",fps:25,res:"720p"},
  {id:3,name:"Camera 3",location:"Side Entrance",area:"Zone A",status:"Online",fps:30,res:"1080p"},
  {id:4,name:"Camera 4",location:"Reception",area:"Zone C",status:"Offline",fps:0,res:"1080p"},
  {id:5,name:"Camera 5",location:"Corridor B",area:"Zone B",status:"Online",fps:30,res:"1080p"},
  {id:6,name:"Camera 6",location:"Stairwell",area:"Zone C",status:"Degraded",fps:12,res:"720p"},
  {id:7,name:"Camera 7",location:"Back Exit",area:"Zone D",status:"Online",fps:30,res:"1080p"},
  {id:8,name:"Camera 8",location:"Rooftop",area:"Zone D",status:"Online",fps:25,res:"720p"},
  {id:9,name:"Camera 9",location:"Loading Bay",area:"Zone E",status:"Online",fps:30,res:"1080p"},
  {id:10,name:"Camera 10",location:"Server Room",area:"Zone E",status:"Offline",fps:0,res:"1080p"},
]
const statusColor = (s:string) => s==="Online"?"#22c55e":s==="Offline"?"#ef4444":"#f59e0b"

export default function CamerasPage() {
  return (
    <div style={{display:"flex",minHeight:"100vh",background:"#0d1117",fontFamily:"Inter,system-ui,sans-serif",color:"#fff"}}>
      <Sidebar active="/cameras" />
      <div style={{flex:1,overflow:"auto"}}>
        <TopBar title="Camera Management" />
        <div style={{padding:"2rem"}}>
          <h1 style={{fontSize:"1.5rem",fontWeight:"700",marginBottom:"0.3rem"}}>Camera Management</h1>
          <p style={{color:"#94a3b8",marginBottom:"2rem",fontSize:"0.9rem"}}>Monitor and manage all surveillance cameras</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"1rem",marginBottom:"2rem"}}>
            {[["Total","10","#1d4ed8"],["Online","8","#22c55e"],["Offline","2","#ef4444"],["Degraded","1","#f59e0b"]].map(([l,v,c])=>(
              <div key={l} style={{background:"#161b22",border:`1px solid ${c}33`,borderRadius:"12px",padding:"1.25rem"}}>
                <div style={{fontSize:"1.8rem",fontWeight:"700",color:c}}>{v}</div>
                <div style={{color:"#94a3b8",fontSize:"0.85rem",marginTop:"0.25rem"}}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"1rem"}}>
            {cameras.map(cam=>(
              <div key={cam.id} style={{background:"#161b22",border:"1px solid #1e2433",borderRadius:"12px",padding:"1.25rem"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"0.75rem"}}>
                  <span style={{fontWeight:"600",fontSize:"0.95rem"}}>{cam.name}</span>
                  <span style={{color:statusColor(cam.status),fontSize:"0.78rem",fontWeight:"600"}}>● {cam.status}</span>
                </div>
                <div style={{color:"#94a3b8",fontSize:"0.85rem",marginBottom:"0.25rem"}}>{cam.location}</div>
                <div style={{color:"#4b5563",fontSize:"0.78rem",marginBottom:"0.75rem"}}>{cam.area}</div>
                <div style={{display:"flex",gap:"0.5rem",fontSize:"0.75rem"}}>
                  <span style={{background:"#0d1117",borderRadius:"6px",padding:"0.2rem 0.5rem",color:"#64748b"}}>{cam.res}</span>
                  <span style={{background:"#0d1117",borderRadius:"6px",padding:"0.2rem 0.5rem",color:"#64748b"}}>{cam.fps} fps</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
