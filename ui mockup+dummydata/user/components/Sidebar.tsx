"use client"

const navItems = [
  {icon:"⊞",label:"Dashboard",path:"/dashboard"},
  {icon:"🖼",label:"Image Detection",path:"/image-detection"},
  {icon:"🎥",label:"Video Detection",path:"/video-detection"},
  {icon:"📷",label:"Live Camera",path:"/live-camera"},
  {icon:"🔔",label:"Alerts",path:"/alerts",badge:3},
  {icon:"📋",label:"History",path:"/history"},
]

export default function Sidebar({activePath}:{activePath:string}) {
  const handleLogout = async () => {
    await fetch(`http://${window.location.hostname}:5000/api/logout`, {method:"POST",credentials:"include"})
    window.location.href=`http://${window.location.hostname}:5000`
  }

  return (
    <div style={{width:"260px",minWidth:"260px",background:"#111318",borderRight:"1px solid #1e2433",display:"flex",flexDirection:"column",minHeight:"100vh"}}>
      <div style={{padding:"1.5rem",display:"flex",alignItems:"center",gap:"12px",borderBottom:"1px solid #1e2433"}}>
        <div style={{width:"36px",height:"36px",background:"#2563eb",borderRadius:"8px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"16px"}}>🛡️</div>
        <div>
          <div style={{fontWeight:"700",color:"#fff",fontSize:"1rem"}}>SentinelAI</div>
          <div style={{color:"#94a3b8",fontSize:"0.72rem"}}>Weapon Detection</div>
        </div>
      </div>
      <div style={{padding:"1rem 1.5rem 0.5rem",color:"#94a3b8",fontSize:"0.7rem",fontWeight:"700",letterSpacing:"0.1em",textTransform:"uppercase"}}>Navigation</div>
      {navItems.map(item=>(
        <div key={item.path} onClick={()=>window.location.href=item.path}
          style={{display:"flex",alignItems:"center",gap:"12px",padding:"0.72rem 1.5rem",cursor:"pointer",
            background:activePath===item.path?"#2563eb":"transparent",
            color:activePath===item.path?"#fff":"#94a3b8",fontSize:"0.9rem",
            fontWeight:activePath===item.path?"600":"400",transition:"background 0.15s"}}>
          <span>{item.icon}</span>
          <span style={{flex:1}}>{item.label}</span>
          {item.badge&&<span style={{background:"#ef4444",color:"#fff",borderRadius:"999px",padding:"0.1rem 0.5rem",fontSize:"0.72rem",fontWeight:"700"}}>{item.badge}</span>}
        </div>
      ))}
      <div style={{marginTop:"auto",padding:"1.5rem",borderTop:"1px solid #1e2433"}}>
        <button onClick={handleLogout} style={{width:"100%",padding:"0.6rem",background:"transparent",border:"1px solid #1e2433",borderRadius:"8px",color:"#94a3b8",cursor:"pointer",fontSize:"0.85rem"}}>
          Logout
        </button>
      </div>
    </div>
  )
}
