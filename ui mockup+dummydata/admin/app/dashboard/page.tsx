"use client"
import { useEffect, useMemo, useRef, useState } from "react"
import Sidebar from "@/components/Sidebar"
import TopBar from "@/components/TopBar"

const formatTime = (value?: string) => {
  if (!value) return "Unknown time"
  const date = new Date(value.replace(" ", "T"))
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

export default function AdminDashboard() {
  const [detections, setDetections] = useState<any[]>([])
  const [alerts, setAlerts] = useState<any[]>([])
  const [totalUsers, setTotalUsers] = useState(0)
  const [newAlert, setNewAlert] = useState(false)
  const [newAlertInfo, setNewAlertInfo] = useState<any>(null)
  const prevLatestAlertIdRef = useRef<number | null>(null)

  const playAlertSound = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
      const beepAt = (startTime: number) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.frequency.value = 880
        osc.type = "square"
        gain.gain.setValueAtTime(0.3, startTime)
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.2)
        osc.start(startTime)
        osc.stop(startTime + 0.2)
      }
      beepAt(ctx.currentTime)
      beepAt(ctx.currentTime + 0.3)
      beepAt(ctx.currentTime + 0.6)
    } catch {}
  }

  const loadDashboard = async () => {
    const base = `http://${window.location.hostname}:5000`
    const cacheBuster = Date.now()
    const [sessionRes, detectionsRes, alertsRes, usersRes] = await Promise.all([
      fetch(`${base}/api/session?_=${cacheBuster}`, { credentials: "include", cache: "no-store" }),
      fetch(`${base}/api/detections?_=${cacheBuster}`, { credentials: "include", cache: "no-store" }),
      fetch(`${base}/api/alerts?_=${cacheBuster}`, { credentials: "include", cache: "no-store" }),
      fetch(`${base}/api/users?_=${cacheBuster}`, { credentials: "include", cache: "no-store" }),
    ])

    const session = await sessionRes.json()
    if (!session.logged_in || session.role !== "admin") {
      window.location.href = "/login"
      return
    }

    const detectionData = await detectionsRes.json()
    const alertData = await alertsRes.json()
    const usersData = await usersRes.json()

    const normalizedDetections = Array.isArray(detectionData) ? detectionData : []
    const normalizedAlerts = Array.isArray(alertData) ? alertData : []
    const latestAlertId = normalizedAlerts.length ? Number(normalizedAlerts[0]?.id || 0) : null

    if (
      prevLatestAlertIdRef.current !== null &&
      latestAlertId !== null &&
      latestAlertId > prevLatestAlertIdRef.current
    ) {
      setNewAlertInfo(normalizedAlerts[0])
      setNewAlert(false)
      setTimeout(() => {
        setNewAlert(true)
        playAlertSound()
      }, 100)
      setTimeout(() => setNewAlert(false), 6100)
    }

    prevLatestAlertIdRef.current = latestAlertId
    setDetections(normalizedDetections.slice(0, 5))
    setAlerts(normalizedAlerts)
    setTotalUsers(Array.isArray(usersData) ? usersData.length : 0)
  }

  useEffect(() => {
    loadDashboard().catch(() => {
      window.location.href = "/login"
    })
    const timer = setInterval(() => {
      loadDashboard().catch(() => {})
    }, 8000)
    return () => clearInterval(timer)
  }, [])

  const stats = useMemo(() => {
    const unresolved = alerts.filter((alert) => ["unresolved", "pending"].includes((alert.status || "").toLowerCase()) || !alert.status).length
    const forwarded = alerts.filter((alert) => (alert.status || "").toLowerCase() === "forwarded").length
    const today = new Date().toISOString().slice(0, 10)
    const todayDetections = detections.filter((item) => (item.timestamp || item.created_at || "").startsWith(today)).length
    return {
      totalUsers,
      activeAlerts: alerts.length,
      unresolved,
      forwarded,
      detectionsToday: todayDetections,
    }
  }, [alerts, detections, totalUsers])

  const statCards = [
    { label: "Total Users", val: String(stats.totalUsers), change: "Registered platform users", color: "#1d4ed8" },
    { label: "Active Alerts", val: String(stats.activeAlerts), change: `${stats.unresolved} unresolved right now`, color: "#ef4444" },
    { label: "Forwarded to Police", val: String(stats.forwarded), change: "Escalated from admin review", color: "#f59e0b" },
    { label: "Detections Today", val: String(stats.detectionsToday), change: "Live detection feed", color: "#22c55e" },
  ]

  const systemStatus = [
    { name: "Backend API", detail: "Admin dashboard connected to live Flask endpoints", status: "Online" },
    { name: "Detection Feed", detail: `${detections.length} recent records available`, status: detections.length ? "Online" : "Idle" },
    { name: "Police Handoff", detail: `${stats.forwarded} alerts currently forwarded`, status: stats.forwarded ? "Active" : "Ready" },
    { name: "Alert Queue", detail: `${stats.unresolved} unresolved alerts awaiting review`, status: stats.unresolved ? "Attention" : "Clear" },
  ]

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0d1117", fontFamily: "Inter,system-ui,sans-serif", color: "#fff" }}>
      <Sidebar active="/dashboard" />
      <div style={{ flex: 1, overflow: "auto" }}>
        <TopBar title="Dashboard" />
        <div style={{ padding: "2rem" }}>
          {newAlert && (
            <div style={{ background: "rgba(239,68,68,0.15)", border: "2px solid #ef4444", borderRadius: "12px", padding: "1rem 1.5rem", marginBottom: "1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", animation: "pulse 1s infinite" }}>
              <div>
                <div style={{ fontWeight: "700", fontSize: "1rem", color: "#ef4444" }}>NEW WEAPON DETECTION ALERT</div>
                <div style={{ color: "#fca5a5", fontSize: "0.85rem", marginTop: "0.2rem" }}>
                  {newAlertInfo?.weapon_type || "Weapon"} at {newAlertInfo?.location || "Unknown location"} with {Number(newAlertInfo?.confidence || 0).toFixed(1)}% confidence
                </div>
              </div>
              <button onClick={() => window.location.href = "/alerts"} style={{ padding: "0.4rem 1rem", background: "#ef4444", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600", fontSize: "0.82rem" }}>
                Review Alerts
              </button>
            </div>
          )}

          <h1 style={{ fontSize: "1.5rem", fontWeight: "700", marginBottom: "0.3rem" }}>Admin Dashboard</h1>
          <p style={{ color: "#94a3b8", marginBottom: "2rem", fontSize: "0.9rem" }}>Live overview driven by real detections and alert workflow state.</p>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "1rem", marginBottom: "2rem" }}>
            {statCards.map((card) => (
              <div key={card.label} style={{ background: "#161b22", border: `1px solid ${card.color}33`, borderRadius: "12px", padding: "1.25rem" }}>
                <div style={{ fontSize: "1.8rem", fontWeight: "700", color: "#fff", marginBottom: "0.2rem" }}>{card.val}</div>
                <div style={{ color: "#94a3b8", fontSize: "0.82rem", fontWeight: "600" }}>{card.label}</div>
                <div style={{ color: card.color, fontSize: "0.75rem", marginTop: "0.25rem" }}>{card.change}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
            <div style={{ background: "#161b22", border: "1px solid #1e2433", borderRadius: "12px", padding: "1.5rem" }}>
              <div style={{ fontWeight: "600", marginBottom: "0.3rem" }}>Recent Detections</div>
              <div style={{ color: "#94a3b8", fontSize: "0.82rem", marginBottom: "1rem" }}>Latest records from `/api/detections`</div>
              {detections.length === 0 ? (
                <div style={{ color: "#4b5563", fontSize: "0.85rem", padding: "1rem 0" }}>No detections yet</div>
              ) : detections.map((item) => (
                <div key={item.id} style={{ borderLeft: "3px solid #ef4444", paddingLeft: "0.75rem", marginBottom: "0.9rem" }}>
                  <div style={{ fontWeight: "600", fontSize: "0.9rem" }}>{item.weapon_type || "Detection"}</div>
                  <div style={{ color: "#94a3b8", fontSize: "0.8rem" }}>{item.location || "Unknown location"}</div>
                  <div style={{ color: "#64748b", fontSize: "0.75rem" }}>{formatTime(item.timestamp || item.created_at)}</div>
                </div>
              ))}
              <button onClick={() => window.location.href = "/detections"} style={{ marginTop: "0.5rem", padding: "0.5rem 1rem", background: "transparent", border: "1px solid #1e2433", borderRadius: "6px", color: "#94a3b8", cursor: "pointer", fontSize: "0.82rem" }}>
                View All Detections
              </button>
            </div>

            <div style={{ background: "#161b22", border: "1px solid #1e2433", borderRadius: "12px", padding: "1.5rem" }}>
              <div style={{ fontWeight: "600", marginBottom: "0.3rem" }}>System Status</div>
              <div style={{ color: "#94a3b8", fontSize: "0.82rem", marginBottom: "1rem" }}>Workflow and service health</div>
              {systemStatus.map((item, index) => (
                <div key={item.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.75rem 0", borderBottom: index < systemStatus.length - 1 ? "1px solid #1e2433" : "none" }}>
                  <div>
                    <div style={{ fontWeight: "600", fontSize: "0.9rem" }}>{item.name}</div>
                    <div style={{ color: "#94a3b8", fontSize: "0.78rem" }}>{item.detail}</div>
                  </div>
                  <span style={{ color: item.status === "Attention" ? "#ef4444" : item.status === "Online" ? "#22c55e" : "#f59e0b", fontSize: "0.82rem", fontWeight: "600" }}>{item.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <style>{`@keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.85; } }`}</style>
    </div>
  )
}
