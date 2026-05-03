"use client"
import {useState} from "react"
export default function AdminLogin() {
  const [u,setU] = useState("")
  const [p,setP] = useState("")
  const [err,setErr] = useState("")
  const [loading,setLoading] = useState(false)
  const inp:any = {width:"100%",padding:"0.72rem 0.9rem",background:"#0d1117",border:"1px solid #1e2433",borderRadius:"8px",color:"#fff",fontSize:"0.93rem",outline:"none",boxSizing:"border-box"}

  const submit = async(e:any)=>{
    e.preventDefault(); setLoading(true); setErr("")
    try {
      const res = await fetch(`http://${window.location.hostname}:5000/api/login`, {
        method:"POST",
        headers:{"Content-Type":"application/json","Accept":"application/json"},
        credentials:"include",
        body:JSON.stringify({username:u.trim().toLowerCase(),password:p,role:"admin"})
      })
      if(!res.ok){
        const text = await res.text()
        let msg = `Server error ${res.status}`
        try{ const d=JSON.parse(text); msg=d.error||msg }catch{}
        setErr(msg); setLoading(false); return
      }
      const d = await res.json()
      if(d.success){ window.location.href="/dashboard" }
      else { setErr(d.error||"Invalid credentials") }
    } catch(e:any) {
      setErr("Cannot connect to Flask. Ensure port 5000 is running.")
    }
    finally { setLoading(false) }
  }

  return (
    <div style={{minHeight:"100vh",background:"#0d1117",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"Inter,system-ui,sans-serif"}}>
      <div style={{background:"#161b22",border:"1px solid #1e2433",borderRadius:"16px",padding:"2.5rem",width:"100%",maxWidth:"400px"}}>
        <div style={{display:"flex",alignItems:"center",gap:"12px",marginBottom:"2rem"}}>
          <div style={{width:"40px",height:"40px",background:"#1d4ed8",borderRadius:"10px",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:"700",fontSize:"1.2rem"}}>🛡️</div>
          <div><div style={{color:"#fff",fontWeight:"700",fontSize:"1rem"}}>SentinelAI</div><div style={{color:"#94a3b8",fontSize:"0.75rem"}}>Admin Panel</div></div>
        </div>
        <h2 style={{color:"#fff",fontSize:"1.4rem",fontWeight:"700",marginBottom:"0.3rem"}}>Admin Login</h2>
        <p style={{color:"#94a3b8",fontSize:"0.85rem",marginBottom:"1.5rem"}}>Sign in to admin dashboard</p>
        {err&&<div style={{background:"rgba(239,68,68,0.1)",border:"1px solid rgba(239,68,68,0.3)",borderRadius:"8px",padding:"0.75rem",color:"#fca5a5",fontSize:"0.85rem",marginBottom:"1rem"}}>{err}</div>}
        <form onSubmit={submit}>
          <div style={{marginBottom:"1rem"}}>
            <label style={{display:"block",color:"#94a3b8",fontSize:"0.78rem",fontWeight:"600",textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:"0.4rem"}}>Username</label>
            <input type="text" value={u} onChange={e=>setU(e.target.value)} placeholder="admin" required style={inp}/>
          </div>
          <div style={{marginBottom:"1.5rem"}}>
            <label style={{display:"block",color:"#94a3b8",fontSize:"0.78rem",fontWeight:"600",textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:"0.4rem"}}>Password</label>
            <input type="password" value={p} onChange={e=>setP(e.target.value)} placeholder="admin123" required style={inp}/>
          </div>
          <button type="submit" disabled={loading} style={{width:"100%",padding:"0.78rem",background:loading?"#374151":"linear-gradient(135deg,#1d4ed8,#7c3aed)",color:"#fff",border:"none",borderRadius:"8px",fontSize:"0.95rem",fontWeight:"600",cursor:loading?"not-allowed":"pointer"}}>
            {loading?"Signing in...":"Login"}
          </button>
        </form>
        <div style={{marginTop:"1.2rem",padding:"0.75rem",background:"rgba(29,78,216,0.08)",border:"1px solid rgba(29,78,216,0.2)",borderRadius:"8px",fontSize:"0.78rem",color:"#94a3b8",textAlign:"center"}}>
          Default: admin / admin123
        </div>
        <a href={`http://${typeof window !== 'undefined' ? window.location.hostname : 'localhost'}:5000`} style={{display:"block",textAlign:"center",marginTop:"0.75rem",color:"#64748b",fontSize:"0.82rem",textDecoration:"none"}}>← Back to Home</a>
      </div>
    </div>
  )
}
