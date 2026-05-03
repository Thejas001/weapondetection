"use client"
import { useEffect, useState } from "react"

const navItems = [
  { icon: "D", label: "Dashboard", path: "/dashboard" },
  { icon: "A", label: "Alerts", path: "/alerts", withBadge: true },
  { icon: "R", label: "Reports", path: "/reports" },
  { icon: "H", label: "History", path: "/history" },
]

export default function Sidebar({ activePath }: { activePath: string }) {
  const [alertCount, setAlertCount] = useState(0)

  useEffect(() => {
    const loadAlerts = async () => {
      try {
        const res = await fetch(`http://${window.location.hostname}:5000/api/alerts`, { credentials: "include" })
        const data = await res.json()
        setAlertCount(Array.isArray(data) ? data.length : 0)
      } catch {}
    }
    loadAlerts()
    const timer = setInterval(loadAlerts, 10000)
    return () => clearInterval(timer)
  }, [])

  const handleLogout = async () => {
    await fetch(`http://${window.location.hostname}:5000/api/logout`, { method: "POST", credentials: "include" })
    window.location.href = `http://${window.location.hostname}:5000`
  }

  return (
    <div style={{ width: "260px", minWidth: "260px", background: "#111318", borderRight: "1px solid #1e2433", display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <div style={{ padding: "1.5rem", display: "flex", alignItems: "center", gap: "12px", borderBottom: "1px solid #1e2433" }}>
        <div style={{ width: "36px", height: "36px", background: "#2563eb", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>PD</div>
        <div>
          <div style={{ fontWeight: "700", color: "#fff", fontSize: "1rem" }}>SentinelAI</div>
          <div style={{ color: "#94a3b8", fontSize: "0.72rem" }}>Police Portal</div>
        </div>
      </div>
      <div style={{ padding: "1rem 1.5rem 0.5rem", color: "#94a3b8", fontSize: "0.7rem", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase" }}>Navigation</div>
      {navItems.map((item) => (
        <div
          key={item.path}
          onClick={() => window.location.href = item.path}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "0.72rem 1.5rem",
            cursor: "pointer",
            background: activePath === item.path ? "#2563eb" : "transparent",
            color: activePath === item.path ? "#fff" : "#94a3b8",
            fontSize: "0.9rem",
            fontWeight: activePath === item.path ? "600" : "400",
            transition: "background 0.15s",
          }}
        >
          <span style={{ width: "20px", display: "inline-flex", justifyContent: "center", color: activePath === item.path ? "#fff" : "#64748b", fontWeight: "700" }}>{item.icon}</span>
          <span style={{ flex: 1 }}>{item.label}</span>
          {item.withBadge && <span style={{ background: "#ef4444", color: "#fff", borderRadius: "999px", padding: "0.1rem 0.5rem", fontSize: "0.72rem", fontWeight: "700" }}>{alertCount}</span>}
        </div>
      ))}
      <div style={{ marginTop: "auto", padding: "1.5rem", borderTop: "1px solid #1e2433" }}>
        <button onClick={handleLogout} style={{ width: "100%", padding: "0.6rem", background: "transparent", border: "1px solid #1e2433", borderRadius: "8px", color: "#94a3b8", cursor: "pointer", fontSize: "0.85rem" }}>
          Logout
        </button>
      </div>
    </div>
  )
}
