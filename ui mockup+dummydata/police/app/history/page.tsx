"use client"
import { useEffect, useState } from "react"
import Sidebar from "@/components/Sidebar"

const formatTime = (value?: string) => {
  if (!value) return "—"
  const date = new Date(value.replace(" ", "T"))
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

export default function HistoryPage() {
  const [history, setHistory] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [dateFilter, setDateFilter] = useState("")

  useEffect(() => {
    fetch(`http://${window.location.hostname}:5000/api/history`, { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        setHistory(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => {
        setHistory([])
        setLoading(false)
      })
  }, [])

  const filtered = history.filter((item: any) => {
    const matchSearch = !search || (item.source_type || item.weapon_type || "").toLowerCase().includes(search.toLowerCase()) || (item.source_filename || "").toLowerCase().includes(search.toLowerCase()) || (item.username || "").toLowerCase().includes(search.toLowerCase())
    const createdAt = item.created_at || ""
    const matchDate = !dateFilter || createdAt.startsWith(dateFilter)
    return matchSearch && matchDate
  })

  const threatColor = (detected: boolean) => detected ? "#ef4444" : "#22c55e"

  const downloadEvidence = async (item: any) => {
    if (!item.report_download_url) {
      alert("No report is attached to this history item yet.")
      return
    }
    try {
      const res = await fetch(`http://${window.location.hostname}:5000${item.report_download_url}`, { credentials: "include" })
      if (!res.ok) {
        alert("Report could not be downloaded.")
        return
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = item.report_filename || `report_${item.id}.pdf`
      link.click()
      URL.revokeObjectURL(url)
    } catch {
      alert("Download failed")
    }
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0a0a0f", fontFamily: "Inter,system-ui,sans-serif", color: "#fff" }}>
      <Sidebar activePath="/history" />
      <div style={{ flex: 1, overflow: "auto", padding: "2rem" }}>
        <h1 style={{ fontSize: "1.6rem", fontWeight: "700", marginBottom: "0.3rem" }}>Detection History</h1>
        <p style={{ color: "#94a3b8", marginBottom: "2rem", fontSize: "0.9rem" }}>View past incidents and alerts with detailed evidence</p>

        <div style={{ background: "#111318", border: "1px solid #1e2433", borderRadius: "12px", padding: "1.5rem", marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "flex-end" }}>
            <div style={{ flex: 1, minWidth: "200px" }}>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search history..." style={{ width: "100%", padding: "0.72rem 0.9rem", background: "#0a0a0f", border: "1px solid #1e2433", borderRadius: "8px", color: "#fff", fontSize: "0.9rem", outline: "none", boxSizing: "border-box" as any }} />
            </div>
            <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} style={{ padding: "0.72rem 0.9rem", background: "#0a0a0f", border: "1px solid #1e2433", borderRadius: "8px", color: "#fff", fontSize: "0.9rem", outline: "none" }} />
          </div>
          <div style={{ color: "#94a3b8", fontSize: "0.85rem", marginTop: "0.75rem" }}>Showing {filtered.length} of {history.length} records</div>
        </div>

        {loading && <div style={{ textAlign: "center", color: "#94a3b8", padding: "3rem" }}>Loading...</div>}

        {!loading && filtered.length === 0 && (
          <div style={{ background: "#111318", border: "1px solid #1e2433", borderRadius: "12px", padding: "4rem", textAlign: "center" }}>
            <div style={{ fontWeight: "700", fontSize: "1.1rem", marginBottom: "0.5rem" }}>No Detection Records</div>
            <div style={{ color: "#94a3b8", fontSize: "0.88rem" }}>Detection history will appear here after detections are made</div>
          </div>
        )}

        {filtered.map((item: any) => (
          <div key={item.id} style={{ background: "#111318", border: "1px solid #1e2433", borderLeft: `4px solid ${threatColor(item.detected)}`, borderRadius: "12px", padding: "1.5rem", marginBottom: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem", gap: "1rem" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "0.25rem", flexWrap: "wrap" }}>
                  <span style={{ fontWeight: "700", fontSize: "1rem" }}>{item.source_type || "Detection"}</span>
                  <span style={{ background: `${threatColor(item.detected)}22`, color: threatColor(item.detected), borderRadius: "999px", padding: "0.15rem 0.6rem", fontSize: "0.72rem", fontWeight: "700" }}>{item.detected ? "Weapon Found" : "Clear"}</span>
                </div>
                <div style={{ color: "#94a3b8", fontSize: "0.9rem" }}>{item.source_filename || "—"}</div>
              </div>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button onClick={() => downloadEvidence(item)} disabled={!item.report_download_url} style={{ padding: "0.4rem 1rem", background: item.report_download_url ? "#2563eb" : "#1f2937", color: "#fff", border: "none", borderRadius: "6px", cursor: item.report_download_url ? "pointer" : "not-allowed", fontSize: "0.82rem", fontWeight: "600" }}>
                  Report
                </button>
                <button onClick={() => downloadEvidence(item)} disabled={!item.report_download_url} style={{ padding: "0.4rem 0.8rem", background: "transparent", border: "1px solid #1e2433", color: item.report_download_url ? "#94a3b8" : "#4b5563", borderRadius: "6px", cursor: item.report_download_url ? "pointer" : "not-allowed", fontSize: "0.82rem" }}>
                  ↓
                </button>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: "1rem", marginBottom: "0.75rem" }}>
              {[["File", item.source_filename || "—"], ["Date", formatTime(item.created_at)], ["Detections", item.detection_count ?? 0], ["User", item.username || "—"], ["Report", item.report_filename || "Not generated"]].map(([label, value]) => (
                <div key={label}><div style={{ color: "#64748b", fontSize: "0.75rem" }}>{label}</div><div style={{ fontWeight: "600", fontSize: "0.88rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{String(value)}</div></div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
