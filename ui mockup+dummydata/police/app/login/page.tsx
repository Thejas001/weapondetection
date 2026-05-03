"use client"
import { useState } from "react"
export default function PoliceLogin() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: any) => {
    e.preventDefault()
    setLoading(true); setError("")
    try {
      const res = await fetch("/api/login", {
        method:"POST",headers:{"Content-Type":"application/json"},credentials:"include",
        body:JSON.stringify({username:username.trim().toLowerCase(),password,role:"police"})
      })
      const data = await res.json()
      if(data.success){ window.location.href="/dashboard" }
      else { setError(data.error||"Invalid credentials") }
    } catch { setError("Cannot connect to Flask server") }
    finally { setLoading(false) }
  }

  return (
    <div style={{minHeight:"100vh",background:"#0a0a0f",display:"flex",alignItems:"center",
      justifyContent:"center",fontFamily:"Inter,system-ui,sans-serif"}}>
      <div style={{background:"#111318",border:"1px solid #1e2433",borderRadius:"16px",padding:"2.5rem",
        width:"100%",maxWidth:"420px",boxShadow:"0 20px 60px rgba(0,0,0,0.5)"}}>
        <div style={{display:"flex",alignItems:"center",gap:"12px",marginBottom:"2rem"}}>
          <div style={{width:"40px",height:"40px",background:"#2563eb",borderRadius:"10px",
            display:"flex",alignItems:"center",justifyContent:"center",fontSize:"18px"}}>👮</div>
          <div>
            <div style={{color:"#fff",fontWeight:"700",fontSize:"1.1rem"}}>SentinelAI</div>
            <div style={{color:"#94a3b8",fontSize:"0.75rem"}}>Weapon Detection</div>
          </div>
        </div>
        <h2 style={{color:"#fff",fontSize:"1.4rem",fontWeight:"700",marginBottom:"0.3rem"}}>Police Login</h2>
        <p style={{color:"#94a3b8",fontSize:"0.85rem",marginBottom:"1.5rem"}}>Sign in to police dashboard</p>
        {error && (
          <div style={{background:"rgba(239,68,68,0.1)",border:"1px solid rgba(239,68,68,0.3)",
            borderRadius:"8px",padding:"0.75rem",color:"#fca5a5",fontSize:"0.85rem",marginBottom:"1rem"}}>
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div style={{marginBottom:"1rem"}}>
            <label style={{display:"block",color:"#94a3b8",fontSize:"0.78rem",fontWeight:"600",
              textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:"0.4rem"}}>Username</label>
            <input type="text" value={username} onChange={e=>setUsername(e.target.value)}
              placeholder="Enter username" required
              style={{width:"100%",padding:"0.72rem 0.9rem",background:"#0a0a0f",border:"1px solid #1e2433",
                borderRadius:"8px",color:"#fff",fontSize:"0.93rem",outline:"none",boxSizing:"border-box"}}/>
          </div>
          <div style={{marginBottom:"1.5rem"}}>
            <label style={{display:"block",color:"#94a3b8",fontSize:"0.78rem",fontWeight:"600",
              textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:"0.4rem"}}>Password</label>
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)}
              placeholder="Enter password" required
              style={{width:"100%",padding:"0.72rem 0.9rem",background:"#0a0a0f",border:"1px solid #1e2433",
                borderRadius:"8px",color:"#fff",fontSize:"0.93rem",outline:"none",boxSizing:"border-box"}}/>
          </div>
          <button type="submit" disabled={loading} style={{width:"100%",padding:"0.78rem",
            background:loading?"#374151":"linear-gradient(135deg,#2563eb,#7c3aed)",
            color:"#fff",border:"none",borderRadius:"8px",fontSize:"0.95rem",fontWeight:"600",
            cursor:loading?"not-allowed":"pointer"}}>
            {loading?"Signing in...":"Login"}
          </button>
        </form>
        <a href={`http://${typeof window !== 'undefined' ? window.location.hostname : 'localhost'}:5000`} style={{display:"block",textAlign:"center",
          marginTop:"1.2rem",color:"#94a3b8",fontSize:"0.85rem",textDecoration:"none"}}>
          ← Back to Home
        </a>
      </div>
    </div>
  )
}
