"use client"
import { useEffect, useMemo, useState } from "react"
import Sidebar from "@/components/Sidebar"

const formatTime = (value?: string) => {
  if (!value) return "Unknown time"
  const date = new Date(value.replace(" ", "T"))
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

export default function PoliceDashboard() {
  const [user, setUser] = useState<any>(null)
  const [alerts, setAlerts] = useState<any[]>([])

  const loadData = async () => {
    const sessionRes = await fetch(`http://${window.location.hostname}:5000/api/session`, { credentials: "include" })
    const sessionData = await sessionRes.json()
    if (!sessionData.logged_in || sessionData.role !== "police") {
      window.location.href = "/login"
      return
    }
    setUser(sessionData)

    const alertsRes = await fetch(`http://${window.location.hostname}:5000/api/alerts`, { credentials: "include" })
    const alertsData = await alertsRes.json()
    setAlerts(Array.isArray(alertsData) ? alertsData : [])
  }

  useEffect(() => {
    loadData().catch(() => {
      window.location.href = "/login"
    })
    const timer = setInterval(() => {
      loadData().catch(() => {})
    }, 10000)
    return () => clearInterval(timer)
  }, [])

  const stats = useMemo(() => {
    const pending = alerts.filter((alert) => ["unresolved", "pending", "forwarded", ""].includes((alert.status || "").toLowerCase())).length
    const acknowledged = alerts.filter((alert) => (alert.status || "").toLowerCase() === "acknowledged").length
    const actioned = alerts.filter((alert) => ["action_taken", "resolved"].includes((alert.status || "").toLowerCase())).length
    return { pending, acknowledged, actioned }
  }, [alerts])

  const systemStatus = [
    { name: "Forwarded Alerts", detail: `${alerts.length} alerts currently available to police`, status: alerts.length ? "Online" : "Idle" },
    { name: "Pending Review", detail: `${stats.pending} alerts awaiting acknowledgement`, status: stats.pending ? "Attention" : "Clear" },
    { name: "Acknowledged", detail: `${stats.acknowledged} alerts already accepted`, status: stats.acknowledged ? "Active" : "Idle" },
    { name: "Completed Actions", detail: `${stats.actioned} alerts marked action taken or resolved`, status: stats.actioned ? "Online" : "Idle" },
  ]

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0a0a0f", fontFamily: "Inter,system-ui,sans-serif", color: "#fff" }}>
      <Sidebar activePath="/dashboard" />
      <div style={{ flex: 1, overflow: "auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1rem 2rem", borderBottom: "1px solid #1e2433", background: "#111318" }}>
          <span style={{ fontWeight: "600", fontSize: "1rem" }}>Dashboard</span>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <span style={{ background: "#ef4444", borderRadius: "999px", padding: "0.2rem 0.6rem", fontSize: "0.75rem", fontWeight: "700" }}>{stats.pending}</span>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div style={{ width: "32px", height: "32px", background: "#2563eb", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "0.85rem" }}>PO</div>
              <div>
                <div style={{ fontSize: "0.85rem", fontWeight: "600" }}>{user?.full_name || "Police Officer"}</div>
                <div style={{ fontSize: "0.72rem", color: "#94a3b8" }}>Police</div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ padding: "2rem" }}>
          <h1 style={{ fontSize: "1.6rem", fontWeight: "700", marginBottom: "0.3rem" }}>Dashboard</h1>
          <p style={{ color: "#94a3b8", marginBottom: "2rem", fontSize: "0.9rem" }}>Real-time police queue driven by forwarded admin alerts.</p>

          <div onClick={() => window.location.href = "/alerts"} style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "12px", padding: "1.2rem 1.5rem", marginBottom: "2rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontWeight: "600", fontSize: "1rem" }}>Forwarded Alerts Queue</div>
              <div style={{ color: "#94a3b8", fontSize: "0.85rem" }}>{stats.pending} alerts still need police acknowledgement</div>
            </div>
            <span style={{ background: "#ef4444", color: "#fff", borderRadius: "999px", padding: "0.2rem 0.8rem", fontSize: "0.85rem", fontWeight: "700" }}>{stats.pending}</span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
            <div style={{ background: "#111318", border: "1px solid #1e2433", borderRadius: "12px", padding: "1.5rem" }}>
              <div style={{ fontWeight: "600", marginBottom: "0.3rem" }}>Recent Forwarded Alerts</div>
              <div style={{ color: "#94a3b8", fontSize: "0.82rem", marginBottom: "1.2rem" }}>Latest alerts sent by the admin workflow</div>
              {alerts.slice(0, 5).map((item) => (
                <div key={item.id} style={{ borderLeft: `4px solid ${item.threat === "High" ? "#ef4444" : item.threat === "Medium" ? "#f59e0b" : "#2563eb"}`, paddingLeft: "1rem", marginBottom: "1rem", paddingBottom: "1rem", borderBottom: "1px solid #1e2433" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "0.25rem", flexWrap: "wrap" }}>
                    <span style={{ fontWeight: "600", fontSize: "0.9rem" }}>{item.weapon_type}</span>
                    <span style={{ background: "rgba(59,130,246,0.15)", color: "#60a5fa", borderRadius: "999px", padding: "0.1rem 0.5rem", fontSize: "0.72rem", fontWeight: "600" }}>{item.status}</span>
                    <span style={{ marginLeft: "auto", fontWeight: "600", fontSize: "0.9rem" }}>{Number(item.confidence || 0).toFixed(2)}%</span>
                  </div>
                  <div style={{ color: "#94a3b8", fontSize: "0.8rem", marginBottom: "0.25rem" }}>{item.location}</div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b" }}>{formatTime(item.timestamp || item.created_at)} • User: {item.username || "Unknown"}</div>
                </div>
              ))}
              {alerts.length === 0 && <div style={{ color: "#64748b", fontSize: "0.82rem" }}>No forwarded alerts yet.</div>}
            </div>

            <div style={{ background: "#111318", border: "1px solid #1e2433", borderRadius: "12px", padding: "1.5rem" }}>
              <div style={{ fontWeight: "600", marginBottom: "0.3rem" }}>Queue Status</div>
              <div style={{ color: "#94a3b8", fontSize: "0.82rem", marginBottom: "1.2rem" }}>Operational summary</div>
              {systemStatus.map((item, index) => (
                <div key={item.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.9rem 0", borderBottom: index < systemStatus.length - 1 ? "1px solid #1e2433" : "none" }}>
                  <div>
                    <div style={{ fontWeight: "600", fontSize: "0.9rem", marginBottom: "0.15rem" }}>{item.name}</div>
                    <div style={{ color: "#94a3b8", fontSize: "0.78rem" }}>{item.detail}</div>
                  </div>
                  <span style={{ color: item.status === "Attention" ? "#ef4444" : item.status === "Online" ? "#22c55e" : "#f59e0b", fontSize: "0.82rem", fontWeight: "600" }}>{item.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
