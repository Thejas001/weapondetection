"use client"
import { useState, useEffect } from "react"
import Sidebar from "@/components/Sidebar"

export default function Alerts() {
  const [alerts, setAlerts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // FIX: fetch from /api/detections which returns user's own detection records
    // /api/alerts only returns data for admin/police roles
    fetch(`http://${window.location.hostname}:5000/api/detections`, { credentials: "include" })
      .then(r => r.json())
      .then(data => {
        // Only show records where a weapon was actually detected
        const weaponAlerts = Array.isArray(data)
          ? data.filter((d: any) => d.weapon_type && d.weapon_type !== "No Weapon" && d.weapon_type !== "")
          : []
        setAlerts(weaponAlerts)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const threatColor = (confidence: any) => {
    const c = parseFloat(confidence || 0)
    return c >= 80 ? "#ef4444" : c >= 50 ? "#f59e0b" : "#22c55e"
  }

  const threatLabel = (confidence: any) => {
    const c = parseFloat(confidence || 0)
    return c >= 80 ? "High" : c >= 50 ? "Medium" : "Low"
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0a0a0f", fontFamily: "Inter,system-ui,sans-serif", color: "#fff" }}>
      <Sidebar activePath="/alerts" />
      <div style={{ flex: 1, padding: "2rem", overflow: "auto" }}>
        <h1 style={{ fontSize: "1.6rem", fontWeight: "700", marginBottom: "0.3rem" }}>Alerts</h1>
        <p style={{ color: "#94a3b8", marginBottom: "2rem", fontSize: "0.9rem" }}>Active weapon detection alerts</p>

        {/* Stats row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem", marginBottom: "2rem" }}>
          {[
            ["Total Detections", alerts.length, "#fff"],
            ["High Threat", alerts.filter((a: any) => parseFloat(a.confidence || 0) >= 80).length, "#ef4444"],
            ["Medium Threat", alerts.filter((a: any) => parseFloat(a.confidence || 0) >= 50 && parseFloat(a.confidence || 0) < 80).length, "#f59e0b"],
          ].map(([l, v, c]) => (
            <div key={l as string} style={{ background: "#111318", border: `1px solid ${c as string}33`, borderRadius: "12px", padding: "1.25rem" }}>
              <div style={{ fontSize: "1.8rem", fontWeight: "700", color: c as string }}>{v}</div>
              <div style={{ color: "#94a3b8", fontSize: "0.85rem", marginTop: "0.25rem" }}>{l}</div>
            </div>
          ))}
        </div>

        {loading ? (
          <div style={{ color: "#94a3b8", padding: "2rem", textAlign: "center" }}>Loading alerts...</div>
        ) : alerts.length === 0 ? (
          <div style={{ background: "#111318", border: "1px solid #1e2433", borderRadius: "12px", padding: "3rem", textAlign: "center" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>✅</div>
            <div style={{ color: "#22c55e", fontSize: "1rem", fontWeight: "600" }}>No active weapon alerts</div>
            <div style={{ color: "#94a3b8", fontSize: "0.85rem", marginTop: "0.5rem" }}>Run an image or video detection to generate alerts</div>
          </div>
        ) : (
          alerts.map((a: any, i: number) => (
            <div key={i} style={{
              background: "#111318",
              borderTop: `1px solid rgba(239,68,68,0.3)`,
              borderRight: `1px solid rgba(239,68,68,0.3)`,
              borderBottom: `1px solid rgba(239,68,68,0.3)`,
              borderLeft: `4px solid ${threatColor(a.confidence)}`,
              borderRadius: "12px",
              padding: "1.5rem",
              marginBottom: "1rem"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "0.3rem" }}>
                    <span style={{ fontWeight: "700", fontSize: "1rem" }}>🔔 {a.weapon_type || "Weapon Detected"}</span>
                    <span style={{
                      background: threatColor(a.confidence) + "22",
                      color: threatColor(a.confidence),
                      borderRadius: "999px",
                      padding: "0.15rem 0.5rem",
                      fontSize: "0.72rem",
                      fontWeight: "600"
                    }}>{threatLabel(a.confidence)} Risk</span>
                  </div>
                  <div style={{ color: "#94a3b8", fontSize: "0.85rem", marginBottom: "0.25rem" }}>
                    {a.location || a.source || "Image Upload"}
                  </div>
                  {a.confidence && (
                    <div style={{ color: "#64748b", fontSize: "0.8rem" }}>
                      Confidence: <span style={{ color: threatColor(a.confidence), fontWeight: "600" }}>{parseFloat(a.confidence).toFixed(1)}%</span>
                    </div>
                  )}
                </div>
                <div style={{ textAlign: "right", color: "#64748b", fontSize: "0.82rem", whiteSpace: "nowrap", marginLeft: "1rem" }}>
                  {(a.timestamp || a.created_at || "").replace("T", " ").split(".")[0]}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}