"use client"
import { useEffect, useMemo, useState } from "react"
import Sidebar from "@/components/Sidebar"

const threatColor = (t: string) => t === "High" ? "#ef4444" : t === "Medium" ? "#f59e0b" : "#22c55e"

const statusColor = (s: string) => {
  const lower = (s || "").toLowerCase()
  if (lower === "unresolved" || lower === "pending" || lower === "forwarded" || !s) return "#ef4444"
  if (lower === "acknowledged") return "#3b82f6"
  if (lower === "action_taken" || lower === "resolved") return "#22c55e"
  return "#94a3b8"
}

const getStatusLabel = (s: string) => {
  const lower = (s || "").toLowerCase()
  if (lower === "forwarded") return "Forwarded By Admin"
  if (lower === "action_taken") return "Action Taken"
  if (lower === "unresolved" || lower === "pending" || !s) return "Pending"
  return s
}

const formatTime = (value?: string) => {
  if (!value) return "Unknown time"
  const date = new Date(value.replace(" ", "T"))
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<any[]>([])
  const [activeFilter, setActiveFilter] = useState("All")
  const [search, setSearch] = useState("")

  const fetchAlerts = async () => {
    try {
      const res = await fetch(`http://${window.location.hostname}:5000/api/alerts`, { credentials: "include" })
      const data = await res.json()
      setAlerts(Array.isArray(data) ? data : [])
    } catch {
      setAlerts([])
    }
  }

  useEffect(() => {
    fetchAlerts()
    const timer = setInterval(fetchAlerts, 10000)
    return () => clearInterval(timer)
  }, [])

  const filteredAlerts = useMemo(() => {
    let base = alerts
    if (search) {
      const needle = search.toLowerCase()
      base = base.filter((alert) =>
        (alert.location || "").toLowerCase().includes(needle) ||
        (alert.type || alert.weapon_type || "").toLowerCase().includes(needle)
      )
    }
    if (activeFilter === "Pending") return base.filter((alert) => ["unresolved", "pending", "forwarded", ""].includes((alert.status || "").toLowerCase()))
    if (activeFilter === "Acknowledged") return base.filter((alert) => (alert.status || "").toLowerCase() === "acknowledged")
    if (activeFilter === "Action Taken") return base.filter((alert) => ["action_taken", "resolved"].includes((alert.status || "").toLowerCase()))
    return base
  }, [activeFilter, alerts, search])

  const updateAlertStatus = async (id: number, action: string) => {
    const res = await fetch(`http://${window.location.hostname}:5000/api/alerts/${id}/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    })
    const data = await res.json()
    if (!data.success) return
    setAlerts((prev) => prev.map((alert) => alert.id === id ? { ...alert, status: data.status } : alert))
  }

  const deleteAlert = async (id: number) => {
    if (!window.confirm("Delete this alert?")) return
    await fetch(`http://${window.location.hostname}:5000/api/alerts/${id}/delete`, { method: "POST", credentials: "include" })
    setAlerts((prev) => prev.filter((alert) => alert.id !== id))
  }

  const viewReport = (alert: any) => {
    window.open(`http://${window.location.hostname}:5000/api/alerts/${alert.id}/report`, "_blank", "noopener,noreferrer")
  }

  const downloadReport = async (alert: any) => {
    const res = await fetch(`http://${window.location.hostname}:5000/api/alerts/${alert.id}/report?download=1`, { credentials: "include" })
    if (!res.ok) {
      window.alert("Report download failed.")
      return
    }
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = alert.report_filename || `report_${alert.id}.pdf`
    link.click()
    URL.revokeObjectURL(url)
  }

  const pendingCount = alerts.filter((alert) => ["unresolved", "pending", "forwarded", ""].includes((alert.status || "").toLowerCase())).length
  const highThreatCount = alerts.filter((alert) => (alert.threat || "").toLowerCase() === "high").length

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0a0a0f", fontFamily: "Inter,system-ui,sans-serif", color: "#fff" }}>
      <Sidebar activePath="/alerts" />
      <div style={{ flex: 1, overflow: "auto", padding: "2rem" }}>
        <h1 style={{ fontSize: "1.6rem", fontWeight: "700", marginBottom: "0.3rem" }}>Police Alerts</h1>
        <p style={{ color: "#94a3b8", marginBottom: "2rem", fontSize: "0.9rem" }}>Forwarded alerts from the admin queue that need police follow-up.</p>

        <div style={{ background: "#111318", border: "1px solid #1e2433", borderRadius: "12px", padding: "1.5rem", marginBottom: "1.5rem" }}>
          <div style={{ marginBottom: "1rem" }}>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by location or weapon type..." style={{ width: "100%", padding: "0.72rem 0.9rem", background: "#0a0a0f", border: "1px solid #1e2433", borderRadius: "8px", color: "#fff", fontSize: "0.9rem", outline: "none", boxSizing: "border-box" }} />
          </div>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {["All", "Pending", "Acknowledged", "Action Taken"].map((filter) => (
              <button key={filter} onClick={() => setActiveFilter(filter)} style={{ padding: "0.4rem 1rem", border: "1px solid #1e2433", borderRadius: "6px", background: activeFilter === filter ? "#2563eb" : "transparent", color: activeFilter === filter ? "#fff" : "#94a3b8", cursor: "pointer", fontSize: "0.85rem" }}>
                {filter}
              </button>
            ))}
          </div>
        </div>

        {filteredAlerts.map((alert) => (
          <div key={alert.id} style={{ background: "#111318", borderTop: `1px solid ${["unresolved", "pending", "forwarded", ""].includes((alert.status || "").toLowerCase()) ? "rgba(239,68,68,0.4)" : "#1e2433"}`, borderRight: `1px solid ${["unresolved", "pending", "forwarded", ""].includes((alert.status || "").toLowerCase()) ? "rgba(239,68,68,0.4)" : "#1e2433"}`, borderBottom: `1px solid ${["unresolved", "pending", "forwarded", ""].includes((alert.status || "").toLowerCase()) ? "rgba(239,68,68,0.4)" : "#1e2433"}`, borderLeft: `4px solid ${threatColor(alert.threat || "High")}`, borderRadius: "12px", padding: "1.5rem", marginBottom: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem", gap: "1rem" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "0.25rem", flexWrap: "wrap" }}>
                  <span style={{ fontWeight: "700", fontSize: "1rem" }}>{alert.type || alert.weapon_type}</span>
                  <span style={{ background: `${threatColor(alert.threat || "High")}22`, color: threatColor(alert.threat || "High"), borderRadius: "999px", padding: "0.15rem 0.6rem", fontSize: "0.72rem", fontWeight: "700" }}>{alert.threat} Risk</span>
                  <span style={{ background: `${statusColor(alert.status)}22`, color: statusColor(alert.status), borderRadius: "999px", padding: "0.15rem 0.6rem", fontSize: "0.72rem", fontWeight: "700" }}>{getStatusLabel(alert.status)}</span>
                </div>
                <div style={{ color: "#94a3b8", fontSize: "0.9rem" }}>{alert.location}</div>
              </div>
              <div style={{ color: "#64748b", fontSize: "0.82rem" }}>{formatTime(alert.timestamp || alert.created_at)}</div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "1rem", marginBottom: "0.75rem" }}>
              {[["Confidence", `${Number(alert.confidence || 0).toFixed(2)}%`], ["Source", alert.source || "image"], ["User", alert.username || "Unknown"], ["ID", `#${alert.id}`]].map(([label, value]) => (
                <div key={label}><div style={{ color: "#64748b", fontSize: "0.75rem" }}>{label}</div><div style={{ fontWeight: "600", fontSize: "0.9rem" }}>{value}</div></div>
              ))}
            </div>
            <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem", paddingTop: "0.75rem", borderTop: "1px solid #1e2433", flexWrap: "wrap" }}>
              <button onClick={() => viewReport(alert)} style={{ padding: "0.5rem 0.9rem", background: "#1d4ed8", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "0.85rem", fontWeight: "600" }}>
                View Report
              </button>
              <button onClick={() => downloadReport(alert)} style={{ padding: "0.5rem 0.9rem", background: "transparent", border: "1px solid #1e2433", color: "#94a3b8", borderRadius: "6px", cursor: "pointer", fontSize: "0.85rem" }}>
                Download
              </button>
              {["unresolved", "pending", "forwarded", ""].includes((alert.status || "").toLowerCase()) && <button onClick={() => updateAlertStatus(alert.id, "acknowledge")} style={{ flex: 1, padding: "0.5rem", background: "#2563eb", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600", fontSize: "0.85rem" }}>Acknowledge</button>}
              {!["action_taken", "resolved"].includes((alert.status || "").toLowerCase()) && <button onClick={() => updateAlertStatus(alert.id, "action_taken")} style={{ flex: 1, padding: "0.5rem", background: "#16a34a", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600", fontSize: "0.85rem" }}>Mark Action Taken</button>}
              <button onClick={() => deleteAlert(alert.id)} style={{ padding: "0.5rem 0.9rem", background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444", borderRadius: "6px", cursor: "pointer", fontSize: "0.85rem" }}>Delete</button>
            </div>
          </div>
        ))}

        {filteredAlerts.length === 0 && <div style={{ background: "#111318", border: "1px solid #1e2433", borderRadius: "12px", padding: "2rem", color: "#94a3b8", textAlign: "center" }}>No forwarded alerts available.</div>}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem", marginTop: "1.5rem" }}>
          {[["Total", alerts.length, "#fff"], ["Pending", pendingCount, "#ef4444"], ["High Threat", highThreatCount, "#f59e0b"]].map(([label, value, color]) => (
            <div key={label as string} style={{ background: "#111318", border: "1px solid #1e2433", borderRadius: "12px", padding: "1rem" }}>
              <div style={{ color: "#94a3b8", fontSize: "0.85rem" }}>{label}</div>
              <div style={{ fontSize: "1.8rem", fontWeight: "700", color: color as string }}>{value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
