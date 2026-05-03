"use client"
import { useEffect } from "react"
export default function Home() {
  useEffect(()=>{
    fetch(`http://${window.location.hostname}:5000/api/session`, {credentials:"include"})
    .then(r=>r.json())
    .then(d=>{ window.location.href = d.logged_in&&d.role==="police"?"/dashboard":"/login" })
    .catch(()=>{ window.location.href="/login" })
  },[])
  return <div style={{height:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"#0a0a0f",color:"#94a3b8",fontFamily:"Inter,system-ui,sans-serif"}}>Loading SentinelAI...</div>
}

