"use client"
import {useState,useEffect} from "react"
import Sidebar from "@/components/Sidebar"
import TopBar from "@/components/TopBar"

export default function ProfilePage() {
  const [user,setUser] = useState<any>(null)
  useEffect(()=>{
    fetch(`http://${window.location.hostname}:5000/api/session`, {credentials:"include"})
    .then(r=>r.json()).then(d=>{if(d.logged_in)setUser(d)}).catch(()=>{})
  },[])
  return (
    <div style={{display:"flex",minHeight:"100vh",background:"#0d1117",fontFamily:"Inter,system-ui,sans-serif",color:"#fff"}}>
      <Sidebar active="/profile" />
      <div style={{flex:1,overflow:"auto"}}>
        <TopBar title="Profile" />
        <div style={{padding:"2rem",maxWidth:"600px"}}>
          <h1 style={{fontSize:"1.5rem",fontWeight:"700",marginBottom:"2rem"}}>Admin Profile</h1>
          <div style={{background:"#161b22",border:"1px solid #1e2433",borderRadius:"12px",padding:"2rem",marginBottom:"1.5rem",textAlign:"center"}}>
            <div style={{width:"80px",height:"80px",background:"linear-gradient(135deg,#1d4ed8,#7c3aed)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:"700",fontSize:"2rem",margin:"0 auto 1rem"}}>AD</div>
            <div style={{fontSize:"1.2rem",fontWeight:"700",marginBottom:"0.25rem"}}>{user?.full_name||"Administrator"}</div>
            <div style={{color:"#94a3b8",fontSize:"0.88rem",marginBottom:"0.5rem"}}>{user?.username||"admin"}</div>
            <span style={{background:"rgba(29,78,216,0.2)",color:"#93c5fd",borderRadius:"999px",padding:"0.2rem 0.8rem",fontSize:"0.75rem",fontWeight:"700",textTransform:"uppercase"}}>Administrator</span>
          </div>
          <div style={{background:"#161b22",border:"1px solid #1e2433",borderRadius:"12px",padding:"1.75rem",marginBottom:"1.5rem"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1rem"}}>
              <h2 style={{fontSize:"1rem",fontWeight:"700"}}>Account Information</h2>
              <button style={{padding:"0.4rem 0.9rem",background:"transparent",border:"1px solid #1e2433",borderRadius:"6px",color:"#94a3b8",cursor:"pointer",fontSize:"0.82rem"}}>Edit</button>
            </div>
            {[["Username",user?.username||"admin"],["Role","Administrator"],["Status","Active"],["User ID",user?.user_id||"—"]].map(([l,v])=>(
              <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"0.75rem 0",borderBottom:"1px solid #1e2433"}}>
                <span style={{color:"#64748b",fontSize:"0.88rem"}}>{l}</span>
                <span style={{fontWeight:"600",fontSize:"0.88rem"}}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

