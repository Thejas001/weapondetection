"use client"
import {useState,useEffect} from "react"
import Sidebar from "@/components/Sidebar"

export default function History() {
  const [history,setHistory] = useState<any[]>([])
  const [loading,setLoading] = useState(true)
  const [search,setSearch] = useState("")

  useEffect(()=>{
    // Fetch from DetectionHistory via our API route
    fetch(`http://${window.location.hostname}:5000/api/detections`,{
      credentials:"include",
      headers: {
        "Content-Type": "application/json"
      }
    })
    .then(r=>r.json())
    .then(data=>{
      // Only show real weapon detections
      const myHistory = Array.isArray(data)
        ? data.filter((d: any) =>
            d.weapon_type &&
            d.weapon_type !== "No Weapon" &&
            d.weapon_type !== ""
          )
        : []
      setHistory(myHistory)
      setLoading(false)
    })
    .catch(()=>{
      setHistory([])
      setLoading(false)
    })
  },[])

  const filtered = history.filter((h:any)=>
    !search||
    (h.weapon_type||h.source_type||"").toLowerCase().includes(search.toLowerCase())||
    (h.location||h.source_filename||"").toLowerCase().includes(search.toLowerCase())
  )
  const threatColor = (c:any)=>parseFloat(c)>85?"#ef4444":parseFloat(c)>60?"#f59e0b":"#22c55e"

  return (
    <div style={{display:"flex",minHeight:"100vh",background:"#0a0a0f",fontFamily:"Inter,system-ui,sans-serif",color:"#fff"}}>
      <Sidebar activePath="/history" />
      <div style={{flex:1,overflow:"auto",padding:"2rem"}}>
        <h1 style={{fontSize:"1.6rem",fontWeight:"700",marginBottom:"0.3rem"}}>Detection History</h1>
        <p style={{color:"#94a3b8",marginBottom:"2rem",fontSize:"0.9rem"}}>Your past detection records</p>

        <div style={{background:"#111318",border:"1px solid #1e2433",borderRadius:"12px",padding:"1rem",marginBottom:"1.5rem"}}>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search history..."
            style={{width:"100%",padding:"0.65rem 0.9rem",background:"#0a0a0f",border:"1px solid #1e2433",borderRadius:"8px",color:"#fff",fontSize:"0.9rem",outline:"none",boxSizing:"border-box" as any}}/>
        </div>

        {loading&&<div style={{textAlign:"center",color:"#94a3b8",padding:"3rem"}}>Loading history...</div>}

        {!loading&&filtered.length===0&&(
          <div style={{background:"#111318",border:"1px solid #1e2433",borderRadius:"12px",padding:"4rem",textAlign:"center"}}>
            <div style={{fontSize:"3rem",marginBottom:"1rem"}}>📋</div>
            <div style={{fontWeight:"700",fontSize:"1.1rem",marginBottom:"0.5rem"}}>No Detection History</div>
            <div style={{color:"#94a3b8",fontSize:"0.88rem"}}>Detection history will appear here after you scan images or videos</div>
          </div>
        )}

        {filtered.map((item:any,i:number)=>(
          <div key={i} style={{background:"#111318",border:"1px solid #1e2433",borderLeft:"4px solid " + threatColor(item.confidence||item.detection_count||0),borderRadius:"12px",padding:"1.5rem",marginBottom:"1rem"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"0.75rem"}}>
              <div>
                <div style={{fontWeight:"700",fontSize:"1rem",marginBottom:"0.25rem"}}>
                  🔍 {item.weapon_type||item.source_type||"Detection"} {item.detected?"— Weapon Found":"— Clear"}
                </div>
                <div style={{color:"#94a3b8",fontSize:"0.85rem"}}>{item.location||item.source_filename||"Unknown source"}</div>
              </div>
              <div style={{display:"flex",gap:"0.5rem",flexDirection:"column",alignItems:"flex-end"}}>
                <span style={{color:item.detected?"#ef4444":"#22c55e",fontSize:"0.82rem",fontWeight:"600"}}>{item.detected?"⚠ Detected":"✅ Clear"}</span>
                <span style={{color:"#4b5563",fontSize:"0.75rem"}}>{item.timestamp||item.created_at||""}</span>
              </div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"1rem"}}>
              {[
                ["Type",item.source_type||item.weapon_type||"—"],
                ["Detections",item.detection_count??item.count??0],
                ["File",item.source_filename||item.image_path||"—"]
              ].map(([l,v])=>(
                <div key={l}><div style={{color:"#64748b",fontSize:"0.75rem"}}>{l}</div><div style={{fontWeight:"600",fontSize:"0.88rem",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{String(v)}</div></div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
