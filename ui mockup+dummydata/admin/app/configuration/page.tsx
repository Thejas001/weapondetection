"use client"
import {useState} from "react"
import Sidebar from "@/components/Sidebar"
import TopBar from "@/components/TopBar"

export default function ConfigurationPage() {
  const [confidence,setConfidence] = useState(75)
  const [sensitivity,setSensitivity] = useState(80)
  const [weapons,setWeapons] = useState({gun:true,knife:true,rifle:true,pistol:true,bomb:false})
  const [saved,setSaved] = useState(false)
  const save = async()=>{
    await fetch(`http://${window.location.hostname}:5000/api/configuration`,{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({confidence,sensitivity,weapons})})
    setSaved(true); setTimeout(()=>setSaved(false),2500)
  }
  return (
    <div style={{display:"flex",minHeight:"100vh",background:"#0d1117",fontFamily:"Inter,system-ui,sans-serif",color:"#fff"}}>
      <Sidebar active="/configuration" />
      <div style={{flex:1,overflow:"auto"}}>
        <TopBar title="Configuration" />
        <div style={{padding:"2rem",maxWidth:"700px"}}>
          <h1 style={{fontSize:"1.5rem",fontWeight:"700",marginBottom:"0.3rem"}}>Detection Configuration</h1>
          <p style={{color:"#94a3b8",marginBottom:"2rem",fontSize:"0.9rem"}}>Adjust AI detection thresholds and sensitivity</p>
          {saved&&<div style={{background:"rgba(34,197,94,0.1)",border:"1px solid rgba(34,197,94,0.3)",borderRadius:"8px",padding:"0.75rem",color:"#86efac",fontSize:"0.85rem",marginBottom:"1rem"}}>✓ Configuration saved successfully</div>}
          <div style={{background:"#161b22",border:"1px solid #1e2433",borderRadius:"12px",padding:"1.75rem",marginBottom:"1.5rem"}}>
            <h2 style={{fontSize:"1rem",fontWeight:"700",marginBottom:"1.5rem"}}>Thresholds</h2>
            <div style={{marginBottom:"1.5rem"}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:"0.5rem"}}>
                <label style={{color:"#94a3b8",fontSize:"0.88rem",fontWeight:"600"}}>Confidence Threshold</label>
                <span style={{color:"#1d4ed8",fontWeight:"700"}}>{confidence}%</span>
              </div>
              <input type="range" min={50} max={99} value={confidence} onChange={e=>setConfidence(+e.target.value)} style={{width:"100%",accentColor:"#1d4ed8"}}/>
              <div style={{color:"#4b5563",fontSize:"0.75rem",marginTop:"0.3rem"}}>Detections below this threshold are ignored</div>
            </div>
            <div>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:"0.5rem"}}>
                <label style={{color:"#94a3b8",fontSize:"0.88rem",fontWeight:"600"}}>Alert Sensitivity</label>
                <span style={{color:"#7c3aed",fontWeight:"700"}}>{sensitivity}%</span>
              </div>
              <input type="range" min={50} max={99} value={sensitivity} onChange={e=>setSensitivity(+e.target.value)} style={{width:"100%",accentColor:"#7c3aed"}}/>
              <div style={{color:"#4b5563",fontSize:"0.75rem",marginTop:"0.3rem"}}>Higher sensitivity triggers more alerts</div>
            </div>
          </div>
          <div style={{background:"#161b22",border:"1px solid #1e2433",borderRadius:"12px",padding:"1.75rem",marginBottom:"1.5rem"}}>
            <h2 style={{fontSize:"1rem",fontWeight:"700",marginBottom:"1.5rem"}}>Weapon Type Detection</h2>
            {Object.entries(weapons).map(([key,val])=>(
              <div key={key} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"0.75rem 0",borderBottom:"1px solid #1e2433"}}>
                <div>
                  <div style={{fontWeight:"600",fontSize:"0.9rem",textTransform:"capitalize"}}>{key}</div>
                  <div style={{color:"#4b5563",fontSize:"0.78rem"}}>Detect {key}s in video and images</div>
                </div>
                <div onClick={()=>setWeapons(w=>({...w,[key]:!w[key as keyof typeof w]}))}
                  style={{width:"44px",height:"24px",borderRadius:"999px",background:val?"#1d4ed8":"#374151",cursor:"pointer",position:"relative",transition:"background 0.2s"}}>
                  <div style={{position:"absolute",top:"3px",left:val?"22px":"3px",width:"18px",height:"18px",borderRadius:"50%",background:"#fff",transition:"left 0.2s"}}/>
                </div>
              </div>
            ))}
          </div>
          <button onClick={save} style={{padding:"0.75rem 2rem",background:"linear-gradient(135deg,#1d4ed8,#7c3aed)",color:"#fff",border:"none",borderRadius:"8px",cursor:"pointer",fontWeight:"600",fontSize:"0.95rem"}}>Save Configuration</button>
        </div>
      </div>
    </div>
  )
}
