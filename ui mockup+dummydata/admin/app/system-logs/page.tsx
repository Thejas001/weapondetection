"use client"
import {useState} from "react"
import Sidebar from "@/components/Sidebar"
import TopBar from "@/components/TopBar"

const LOGS = [
  {level:"INFO",time:"12:44:01",msg:"User admin logged in successfully"},
  {level:"INFO",time:"12:43:22",msg:"Detection engine initialized with YOLOv8"},
  {level:"WARN",time:"12:42:11",msg:"Camera 4 offline — connectivity lost"},
  {level:"INFO",time:"12:41:55",msg:"Weapon detection: Gun detected at Camera 1 (94.2%)"},
  {level:"INFO",time:"12:40:30",msg:"Session started for user: police"},
  {level:"ERROR",time:"12:39:15",msg:"Failed to connect to Camera 10 — timeout"},
  {level:"INFO",time:"12:38:44",msg:"Weapon detection: Knife detected at Camera 3 (87.5%)"},
  {level:"INFO",time:"12:37:12",msg:"System health check passed — all services nominal"},
  {level:"WARN",time:"12:35:01",msg:"High GPU utilization detected (89%)"},
  {level:"INFO",time:"12:33:50",msg:"Admin panel accessed from 127.0.0.1"},
  {level:"INFO",time:"12:32:15",msg:"Database backup completed successfully"},
  {level:"ERROR",time:"12:30:00",msg:"Alert delivery failed — email SMTP timeout"},
]
const levelColor = (l:string) => l==="ERROR"?"#ef4444":l==="WARN"?"#f59e0b":"#22c55e"
const levelBg = (l:string) => l==="ERROR"?"rgba(239,68,68,0.12)":l==="WARN"?"rgba(245,158,11,0.12)":"rgba(34,197,94,0.08)"

export default function SystemLogsPage() {
  const [filter,setFilter] = useState("ALL")
  const filtered = LOGS.filter(l=>filter==="ALL"||l.level===filter)
  return (
    <div style={{display:"flex",minHeight:"100vh",background:"#0d1117",fontFamily:"Inter,system-ui,sans-serif",color:"#fff"}}>
      <Sidebar active="/system-logs" />
      <div style={{flex:1,overflow:"auto"}}>
        <TopBar title="System Logs" />
        <div style={{padding:"2rem"}}>
          <h1 style={{fontSize:"1.5rem",fontWeight:"700",marginBottom:"0.3rem"}}>System Logs</h1>
          <p style={{color:"#94a3b8",marginBottom:"2rem",fontSize:"0.9rem"}}>Real-time system activity and error logs</p>
          <div style={{display:"flex",gap:"0.5rem",marginBottom:"1.5rem"}}>
            {["ALL","INFO","WARN","ERROR"].map(f=>(
              <button key={f} onClick={()=>setFilter(f)} style={{padding:"0.4rem 0.9rem",border:"1px solid #1e2433",borderRadius:"8px",background:filter===f?levelColor(f==="ALL"?"INFO":f)+"33":"transparent",color:filter===f?levelColor(f==="ALL"?"INFO":f):"#94a3b8",cursor:"pointer",fontSize:"0.82rem",fontWeight:"600"}}>{f}</button>
            ))}
          </div>
          <div style={{background:"#161b22",border:"1px solid #1e2433",borderRadius:"12px",overflow:"hidden"}}>
            {filtered.map((log,i)=>(
              <div key={i} style={{display:"flex",alignItems:"flex-start",gap:"1rem",padding:"0.85rem 1.25rem",borderBottom:i<filtered.length-1?"1px solid #1e2433":"none",background:i%2===0?"transparent":"transparent"}}>
                <span style={{background:levelBg(log.level),color:levelColor(log.level),borderRadius:"6px",padding:"0.2rem 0.5rem",fontSize:"0.72rem",fontWeight:"700",minWidth:"50px",textAlign:"center"}}>{log.level}</span>
                <span style={{color:"#4b5563",fontSize:"0.82rem",minWidth:"70px",fontFamily:"monospace"}}>{log.time}</span>
                <span style={{fontSize:"0.88rem",color:"#d1d5db"}}>{log.msg}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
