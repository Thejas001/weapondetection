"use client"
import { useEffect, useState } from "react"

export default function TopBar({ title }: { title?: string }) {
  const [user, setUser] = useState<any>(null)
  const [alertCount, setAlertCount] = useState(0)

  useEffect(() => {
    fetch(`http://${window.location.hostname}:5000/api/session`, { credentials: "include" })
      .then((r) => r.json())
      .then((data) => { if (data.logged_in) setUser(data) })
      .catch(() => {})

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

  const logout = async () => {
    await fetch(`http://${window.location.hostname}:5000/api/logout`, { method: "POST", credentials: "include" })
    window.location.href = `http://${window.location.hostname}:5000`
  }

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.75rem 1.5rem", background: "#0d1117", borderBottom: "1px solid #1e2433", position: "sticky", top: 0, zIndex: 10 }}>
      <span style={{ color: "#fff", fontWeight: "600", fontSize: "0.95rem" }}>{title || "Dashboard"}</span>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <div onClick={() => window.location.href = "/alerts"} style={{ minWidth: "28px", height: "28px", padding: "0 8px", background: "#ef4444", borderRadius: "999px", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: "0.72rem", fontWeight: "700", cursor: "pointer" }}>
          {alertCount}
        </div>
        <div onClick={logout} style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
          <div style={{ width: "32px", height: "32px", background: "#1d4ed8", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: "700", fontSize: "0.8rem" }}>AD</div>
          <div>
            <div style={{ color: "#fff", fontSize: "0.85rem", fontWeight: "600" }}>{user?.full_name || user?.username || "Admin"}</div>
            <div style={{ color: "#94a3b8", fontSize: "0.72rem" }}>Administrator</div>
          </div>
        </div>
      </div>
    </div>
  )
}
