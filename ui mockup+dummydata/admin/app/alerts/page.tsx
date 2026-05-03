"use client"
import { useEffect, useState } from "react"
import Sidebar from "@/components/Sidebar"
import TopBar from "@/components/TopBar"

const threatColor = (t: string) => t === "High" ? "#ef4444" : t === "Medium" ? "#f59e0b" : "#22c55e"

const statusColor = (s: string) => {
  const l = (s || "").toLowerCase()
  if (l === "unresolved" || l === "pending" || !s) return "#ef4444"
  if (l === "forwarded") return "#f59e0b"
  if (l === "acknowledged") return "#3b82f6"
  return "#22c55e"
}

const formatTime = (value?: string) => {
  if (!value) return "Unknown time"
  const date = new Date(value.replace(" ", "T"))
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<any[]>([])
  const [activeFilter, setActiveFilter] = useState("All")
  const [loading, setLoading] = useState(true)

  const fetchAlerts = async () => {
    try {
      const res = await fetch(`http://${window.location.hostname}:5000/api/alerts?_=${Date.now()}`, {
        credentials: "include",
        cache: "no-store",
      })
      const data = await res.json()
      setAlerts(Array.isArray(data) ? data : [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAlerts()
    const timer = setInterval(fetchAlerts, 5000)
    const onFocus = () => { fetchAlerts() }
    window.addEventListener("focus", onFocus)
    return () => {
      clearInterval(timer)
      window.removeEventListener("focus", onFocus)
    }
  }, [])

  const isUnresolved = (s: string) => {
    const l = (s || "").toLowerCase()
    return l === "unresolved" || l === "pending" || !s
  }
  const isAcknowledged = (s: string) => (s || "").toLowerCase() === "acknowledged"
  const isResolved = (s: string) => {
    const l = (s || "").toLowerCase()
    return l === "resolved" || l === "action_taken"
  }
  const isForwarded = (s: string) => (s || "").toLowerCase() === "forwarded"

  const filtered = alerts.filter((alert) => {
    if (activeFilter === "Unresolved") return isUnresolved(alert.status)
    if (activeFilter === "Forwarded") return isForwarded(alert.status)
    if (activeFilter === "Acknowledged") return isAcknowledged(alert.status)
    if (activeFilter === "Resolved") return isResolved(alert.status)
    return true
  })

  const stats = {
    unresolved: alerts.filter((a) => isUnresolved(a.status)).length,
    forwarded: alerts.filter((a) => isForwarded(a.status)).length,
    acknowledged: alerts.filter((a) => isAcknowledged(a.status)).length,
    resolved: alerts.filter((a) => isResolved(a.status)).length,
  }

  const updateAlertStatus = async (id: number, action: string) => {
    const res = await fetch(`http://${window.location.hostname}:5000/api/alerts/${id}/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    })
    const data = await res.json()
    if (!data.success) return
    setAlerts((prev) =>
      prev.map((alert) =>
        alert.id === id
          ? { ...alert, status: data.status, forwarded_to: data.forwarded_to ?? alert.forwarded_to }
          : alert
      )
    )
  }

  const deleteAlert = async (id: number) => {
    if (!window.confirm("Delete alert?")) return
    await fetch(`http://${window.location.hostname}:5000/api/alerts/${id}/delete`, {
      method: "POST",
      credentials: "include",
    })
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

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0d1117", fontFamily: "Inter,system-ui,sans-serif", color: "#fff" }}>
      <Sidebar active="/alerts" />
      <div style={{ flex: 1, overflow: "auto" }}>
        <TopBar title="Alert Management" />
        <div style={{ padding: "2rem" }}>
          <h1 style={{ fontSize: "1.5rem", fontWeight: "700", marginBottom: "0.3rem" }}>Alert Management</h1>
          <p style={{ color: "#94a3b8", marginBottom: "2rem", fontSize: "0.9rem" }}>Live detection alerts from the backend, with police handoff tracking.</p>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "1rem", marginBottom: "2rem" }}>
            {[
              ["Unresolved", stats.unresolved, "#ef4444"],
              ["Forwarded", stats.forwarded, "#f59e0b"],
              ["Acknowledged", stats.acknowledged, "#3b82f6"],
              ["Resolved", stats.resolved, "#22c55e"],
            ].map(([label, value, color]) => (
              <div key={label as string} style={{ background: "#161b22", border: `1px solid ${(color as string)}33`, borderRadius: "12px", padding: "1.25rem" }}>
                <div style={{ fontSize: "1.8rem", fontWeight: "700", color: color as string }}>{value}</div>
                <div style={{ color: "#94a3b8", fontSize: "0.85rem", marginTop: "0.25rem" }}>{label}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
            {["All", "Unresolved", "Forwarded", "Acknowledged", "Resolved"].map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                style={{
                  padding: "0.45rem 1rem",
                  border: "1px solid #1e2433",
                  borderRadius: "8px",
                  background: activeFilter === filter ? "#1d4ed8" : "transparent",
                  color: activeFilter === filter ? "#fff" : "#94a3b8",
                  cursor: "pointer",
                  fontSize: "0.85rem",
                  fontWeight: "600",
                }}
              >
                {filter}
              </button>
            ))}
          </div>

          {loading && <div style={{ color: "#94a3b8", textAlign: "center", padding: "3rem" }}>Loading alerts...</div>}

          {!loading && filtered.length === 0 && (
            <div style={{ background: "#161b22", border: "1px solid #1e2433", borderRadius: "12px", padding: "3rem", textAlign: "center", color: "#94a3b8" }}>
              No live alerts available.
            </div>
          )}

          {filtered.map((alert) => (
            <div
              key={alert.id}
              style={{
                background: "#161b22",
                borderTop: `1px solid ${isUnresolved(alert.status) ? "rgba(239,68,68,0.4)" : "#1e2433"}`,
                borderRight: `1px solid ${isUnresolved(alert.status) ? "rgba(239,68,68,0.4)" : "#1e2433"}`,
                borderBottom: `1px solid ${isUnresolved(alert.status) ? "rgba(239,68,68,0.4)" : "#1e2433"}`,
                borderLeft: `4px solid ${threatColor(alert.threat || "High")}`,
                borderRadius: "12px",
                padding: "1.5rem",
                marginBottom: "1rem",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", marginBottom: "0.75rem" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "0.35rem" }}>
                    <span style={{ fontWeight: "700", fontSize: "1rem" }}>{alert.type || alert.weapon_type || "Alert"}</span>
                    <span style={{ background: `${threatColor(alert.threat || "High")}22`, color: threatColor(alert.threat || "High"), borderRadius: "999px", padding: "0.15rem 0.5rem", fontSize: "0.72rem", fontWeight: "700" }}>{alert.threat || "High"}</span>
                    <span style={{ background: `${statusColor(alert.status)}22`, color: statusColor(alert.status), borderRadius: "999px", padding: "0.15rem 0.5rem", fontSize: "0.72rem", fontWeight: "700" }}>{alert.status}</span>
                    {alert.forwarded_to === "police" && (
                      <span style={{ background: "rgba(245,158,11,0.18)", color: "#f59e0b", borderRadius: "999px", padding: "0.15rem 0.5rem", fontSize: "0.72rem", fontWeight: "700" }}>
                        Sent to Police
                      </span>
                    )}
                  </div>
                  <div style={{ color: "#94a3b8", fontSize: "0.9rem" }}>{alert.location || "Unknown location"}</div>
                </div>
                <div style={{ color: "#64748b", fontSize: "0.82rem", textAlign: "right" }}>{formatTime(alert.timestamp || alert.created_at)}</div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "0.75rem", marginBottom: "1rem" }}>
                <div><div style={{ color: "#64748b", fontSize: "0.75rem" }}>Confidence</div><div style={{ fontWeight: "600" }}>{Number(alert.confidence || 0).toFixed(2)}%</div></div>
                <div><div style={{ color: "#64748b", fontSize: "0.75rem" }}>Source</div><div style={{ fontWeight: "600" }}>{alert.source || "image"}</div></div>
                <div><div style={{ color: "#64748b", fontSize: "0.75rem" }}>User</div><div style={{ fontWeight: "600" }}>{alert.username || "Unknown"}</div></div>
                <div><div style={{ color: "#64748b", fontSize: "0.75rem" }}>Alert ID</div><div style={{ fontWeight: "600" }}>#{alert.id}</div></div>
              </div>

              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                <button onClick={() => viewReport(alert)} style={{ padding: "0.4rem 0.9rem", background: "#1d4ed8", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "0.82rem", fontWeight: "600" }}>
                  View Report
                </button>
                <button onClick={() => downloadReport(alert)} style={{ padding: "0.4rem 0.9rem", background: "transparent", border: "1px solid #1e2433", color: "#94a3b8", borderRadius: "6px", cursor: "pointer", fontSize: "0.82rem" }}>
                  Download
                </button>
                {isUnresolved(alert.status) && (
                  <button onClick={() => updateAlertStatus(alert.id, "acknowledge")} style={{ padding: "0.4rem 0.9rem", background: "#3b82f6", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "0.82rem", fontWeight: "600" }}>
                    Acknowledge
                  </button>
                )}
                {!isResolved(alert.status) && (
                  <button onClick={() => updateAlertStatus(alert.id, "resolve")} style={{ padding: "0.4rem 0.9rem", background: "#22c55e", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "0.82rem", fontWeight: "600" }}>
                    Resolve
                  </button>
                )}
                {alert.forwarded_to !== "police" && (
                  <button onClick={() => updateAlertStatus(alert.id, "forward")} style={{ padding: "0.4rem 0.9rem", background: "transparent", border: "1px solid #f59e0b", color: "#f59e0b", borderRadius: "6px", cursor: "pointer", fontSize: "0.82rem" }}>
                    Forward to Police
                  </button>
                )}
                <button onClick={() => deleteAlert(alert.id)} style={{ padding: "0.4rem 0.9rem", background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444", borderRadius: "6px", cursor: "pointer", fontSize: "0.82rem" }}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
