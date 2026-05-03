"use client"
import { useState, useEffect } from "react"
import Sidebar from "@/components/Sidebar"

const recentActivity = [
  {weapon:"Gun Detected",severity:"Critical",location:"Camera 3 - Main Entrance",confidence:94.2,time:"2 min ago"},
  {weapon:"Knife Detected",severity:"Warning",location:"Camera 7 - Parking Lot",confidence:87.5,time:"15 min ago"},
  {weapon:"Gun Detected",severity:"Acknowledged",location:"Camera 1 - Lobby",confidence:91.8,time:"1 hour ago"},
  {weapon:"Knife Detected",severity:"Acknowledged",location:"Camera 5 - Corridor B",confidence:78.3,time:"3 hours ago"},
]
const systemStatus = [
  {name:"Camera Network",detail:"8 of 10 cameras active",status:"Online"},
  {name:"AI Processing Server",detail:"GPU utilization: 42%",status:"Online"},
  {name:"Detection Engine",detail:"YOLOv8 model loaded",status:"Online"},
  {name:"Network Status",detail:"Latency: 120ms (elevated)",status:"Degraded"},
]
const quickActions = [
  {icon:"🖼",title:"Scan Image",desc:"Upload and analyze",path:"/image-detection"},
  {icon:"🎥",title:"Scan Video",desc:"Upload and process",path:"/video-detection"},
  {icon:"📷",title:"Live Camera",desc:"Real-time monitoring",path:"/live-camera"},
  {icon:"🔔",title:"View Alerts",desc:"3 unresolved",path:"/alerts"},
]
const severityColor = (s:string) => s==="Critical"?"#ef4444":s==="Warning"?"#f59e0b":"#2563eb"

export default function UserDashboard() {
  const [user, setUser] = useState<any>(null)

  useEffect(()=>{
    fetch(`http://${window.location.hostname}:5000/api/session`, {credentials:"include"})
    .then(r=>r.json())
    .then(data=>{
      if(!data.logged_in||data.role!=="user"){window.location.href="/login";return}
      setUser(data)
    })
    .catch(()=>window.location.href="/login")
  },[])

  return (
    <div style={{display:"flex",minHeight:"100vh",background:"#0a0a0f",fontFamily:"Inter,system-ui,sans-serif",color:"#fff"}}>
      <Sidebar activePath="/dashboard" />
      <div style={{flex:1,overflow:"auto"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"1rem 2rem",borderBottom:"1px solid #1e2433",background:"#111318"}}>
          <span style={{fontWeight:"600",fontSize:"1rem"}}>Dashboard</span>
          <div style={{display:"flex",alignItems:"center",gap:"1rem"}}>
            <span style={{background:"#ef4444",borderRadius:"999px",padding:"0.2rem 0.6rem",fontSize:"0.75rem",fontWeight:"700"}}>3</span>
            <div style={{display:"flex",alignItems:"center",gap:"8px"}}>
              <div style={{width:"32px",height:"32px",background:"#2563eb",borderRadius:"8px",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:"700",fontSize:"0.85rem"}}>US</div>
              <div>
                <div style={{fontSize:"0.85rem",fontWeight:"600"}}>{user?.username||"User"}</div>
                <div style={{fontSize:"0.72rem",color:"#94a3b8"}}>User</div>
              </div>
            </div>
          </div>
        </div>
        <div style={{padding:"2rem"}}>
          <h1 style={{fontSize:"1.6rem",fontWeight:"700",marginBottom:"0.3rem"}}>Dashboard</h1>
          <p style={{color:"#94a3b8",marginBottom:"2rem",fontSize:"0.9rem"}}>Security monitoring overview</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"1rem",marginBottom:"2rem"}}>
            {quickActions.map((a,i)=>(
              <div key={i} onClick={()=>window.location.href=a.path}
                style={{background:"#111318",border:"1px solid #1e2433",borderRadius:"12px",padding:"1.5rem",cursor:"pointer",display:"flex",alignItems:"center",gap:"1rem",transition:"border-color 0.2s"}}
                onMouseOver={e=>(e.currentTarget.style.borderColor="#2563eb")} onMouseOut={e=>(e.currentTarget.style.borderColor="#1e2433")}>
                <span style={{fontSize:"1.5rem"}}>{a.icon}</span>
                <div><div style={{fontWeight:"600",fontSize:"0.95rem"}}>{a.title}</div><div style={{color:"#94a3b8",fontSize:"0.8rem"}}>{a.desc}</div></div>
              </div>
            ))}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1.5rem"}}>
            <div style={{background:"#111318",border:"1px solid #1e2433",borderRadius:"12px",padding:"1.5rem"}}>
              <div style={{fontWeight:"600",marginBottom:"0.3rem"}}>Recent Activity</div>
              <div style={{color:"#94a3b8",fontSize:"0.82rem",marginBottom:"1.2rem"}}>Latest detection events</div>
              {recentActivity.map((item,i)=>(
                <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",padding:"0.9rem 0",borderBottom:i<recentActivity.length-1?"1px solid #1e2433":"none"}}>
                  <div>
                    <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"0.2rem"}}>
                      <span style={{fontWeight:"600",fontSize:"0.9rem"}}>{item.weapon}</span>
                      <span style={{background:severityColor(item.severity)+"22",color:severityColor(item.severity),borderRadius:"999px",padding:"0.15rem 0.6rem",fontSize:"0.72rem",fontWeight:"600"}}>{item.severity}</span>
                    </div>
                    <div style={{color:"#94a3b8",fontSize:"0.8rem"}}>{item.location}</div>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontWeight:"600",fontSize:"0.9rem"}}>{item.confidence}%</div>
                    <div style={{color:"#94a3b8",fontSize:"0.78rem"}}>{item.time}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{background:"#111318",border:"1px solid #1e2433",borderRadius:"12px",padding:"1.5rem"}}>
              <div style={{fontWeight:"600",marginBottom:"0.3rem"}}>System Status</div>
              <div style={{color:"#94a3b8",fontSize:"0.82rem",marginBottom:"1.2rem"}}>Infrastructure health</div>
              {systemStatus.map((s,i)=>(
                <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"0.9rem 0",borderBottom:i<systemStatus.length-1?"1px solid #1e2433":"none"}}>
                  <div>
                    <div style={{fontWeight:"600",fontSize:"0.9rem",marginBottom:"0.15rem"}}>{s.name}</div>
                    <div style={{color:"#94a3b8",fontSize:"0.78rem"}}>{s.detail}</div>
                  </div>
                  <span style={{color:s.status==="Online"?"#22c55e":"#f59e0b",fontSize:"0.82rem",fontWeight:"600"}}>● {s.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

