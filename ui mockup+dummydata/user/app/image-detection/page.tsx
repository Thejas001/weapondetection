"use client"
import { useState, useRef } from "react"
import Sidebar from "@/components/Sidebar"

export default function ImageDetectionPage() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  const onFile = (f: File) => {
    setFile(f); setResult(null); setError("")
    const r = new FileReader(); r.onload = e => setPreview(e.target?.result as string); r.readAsDataURL(f)
  }

  const detect = async () => {
    if (!file) { setError("Please select an image file"); return }
    setLoading(true); setError(""); setResult(null)
    try {
      const fd = new FormData()
      fd.append("file", file)
      // FIX: Added "Accept: application/json" so Flask returns JSON instead of HTML
      const res = await fetch(`http://${window.location.hostname}:5000/predict`, {
        method: "POST",
        credentials: "include",
        headers: { "Accept": "application/json" },
        body: fd
      })
      if (!res.ok) {
        const text = await res.text()
        setError(`Detection failed (${res.status}). ${text.includes("login") || text.includes("redirect") ? "Please login first, then return here." : ""}`)
        setLoading(false); return
      }
      const ct = res.headers.get("content-type") || ""
      if (ct.includes("json")) {
        const d = await res.json(); setResult(d)
      } else {
        const text = await res.text()
        const detected = text.includes("DETECTED") || text.includes("weapon")
        const countMatch = text.match(/Total Detections: (\d+)/)
        setResult({ status: detected ? "WEAPON DETECTED" : "NO WEAPON DETECTED", detection_count: countMatch ? parseInt(countMatch[1]) : 0, html: true })
      }
    } catch (e: any) { setError("Connection error: " + e.message + ". Ensure Flask is running on port 5000.") }
    finally { setLoading(false) }
  }

  const handleDownloadReport = async () => {
    if (!result) return
    try {
      const historyId = result.report_details?.history_id
      if (historyId) {
        const res = await fetch(
          `http://${window.location.hostname}:5000/api/user/report/${historyId}/download`,
          { credentials: "include" }
        )
        if (res.ok) {
          const blob = await res.blob()
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `detection_report_${historyId}.pdf`
          document.body.appendChild(a)
          a.click()
          document.body.removeChild(a)
          setTimeout(() => URL.revokeObjectURL(url), 3000)
          return
        }
      }
      // Fallback: get latest from /api/reports
      const reportsRes = await fetch(
        `http://${window.location.hostname}:5000/api/reports`,
        { credentials: "include" }
      )
      const reports = await reportsRes.json()
      if (reports && reports.length > 0) {
        const latest = reports[reports.length - 1]
        const pdfRes = await fetch(
          `http://${window.location.hostname}:5000/api/report/${latest.id}/pdf`,
          { credentials: "include" }
        )
        if (pdfRes.ok) {
          const blob = await pdfRes.blob()
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `detection_report_${Date.now()}.pdf`
          document.body.appendChild(a)
          a.click()
          document.body.removeChild(a)
          setTimeout(() => URL.revokeObjectURL(url), 3000)
        }
      } else {
        alert("No report found. Please run detection first.")
      }
    } catch (err) {
      console.error("Download error:", err)
      alert("Cannot download report. Make sure Flask is running.")
    }
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0a0a0f", fontFamily: "Inter,system-ui,sans-serif", color: "#fff" }}>
      <Sidebar activePath="/image-detection" />
      <div style={{ flex: 1, overflow: "auto", padding: "2rem" }}>
        <h1 style={{ fontSize: "1.6rem", fontWeight: "700", marginBottom: "0.3rem" }}>Image Detection</h1>
        <p style={{ color: "#94a3b8", marginBottom: "2rem", fontSize: "0.9rem" }}>Upload an image to detect weapons using AI</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
          <div style={{ background: "#111318", border: "1px solid #1e2433", borderRadius: "12px", padding: "1.5rem" }}>
            <div style={{ fontWeight: "600", marginBottom: "1rem" }}>Upload Image</div>
            <div onClick={() => inputRef.current?.click()} style={{ border: "2px dashed #1e2433", borderRadius: "10px", padding: "2.5rem", textAlign: "center", cursor: "pointer", background: "#0a0a0f", marginBottom: "1rem", minHeight: "180px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              {preview ? <img src={preview} alt="preview" style={{ maxHeight: "160px", maxWidth: "100%", borderRadius: "8px" }} /> : <>
                <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>🖼️</div>
                <div style={{ color: "#64748b", fontSize: "0.9rem" }}>Click to select image</div>
                <div style={{ color: "#4b5563", fontSize: "0.78rem", marginTop: "0.25rem" }}>JPG, PNG, WebP</div>
              </>}
            </div>
            <input ref={inputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => e.target.files?.[0] && onFile(e.target.files[0])} />
            {file && <div style={{ color: "#94a3b8", fontSize: "0.82rem", marginBottom: "0.75rem" }}>📎 {file.name} ({(file.size / 1024).toFixed(1)} KB)</div>}
            {error && <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "8px", padding: "0.75rem", color: "#fca5a5", fontSize: "0.85rem", marginBottom: "0.75rem" }}>{error}</div>}
            <button onClick={detect} disabled={loading || !file} style={{ width: "100%", padding: "0.75rem", background: loading || !file ? "#374151" : "linear-gradient(135deg,#2563eb,#7c3aed)", color: "#fff", border: "none", borderRadius: "8px", cursor: loading || !file ? "not-allowed" : "pointer", fontWeight: "600", fontSize: "0.9rem" }}>
              {loading ? "🔍 Analyzing..." : "🔍 Detect Weapons"}
            </button>
          </div>
          <div style={{ background: "#111318", border: "1px solid #1e2433", borderRadius: "12px", padding: "1.5rem" }}>
            <div style={{ fontWeight: "600", marginBottom: "1rem" }}>Detection Results</div>
            {!result && !loading && <div style={{ color: "#4b5563", fontSize: "0.9rem", padding: "2rem 0", textAlign: "center" }}>Results will appear here after analysis</div>}
            {loading && <div style={{ color: "#94a3b8", fontSize: "0.9rem", textAlign: "center", padding: "2rem 0" }}>🔄 Running AI detection...</div>}
            {result && (
              <div style={{ background: "#111318", border: "1px solid #1e2433", borderRadius: "12px", padding: "1.5rem", marginTop: "1.5rem" }}>
                <h3 style={{ fontWeight: "700", fontSize: "1rem", marginBottom: "1rem", color: "#fff" }}>Detection Results</h3>

                {/* Summary stats */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem", marginBottom: "1.5rem" }}>
                  <div style={{ background: "#0a0a0f", borderRadius: "8px", padding: "1rem", textAlign: "center" }}>
                    <div style={{ fontSize: "1.5rem", fontWeight: "700", color: (result.detections?.length || 0) > 0 ? "#ef4444" : "#22c55e" }}>
                      {result.detections?.length || 0}
                    </div>
                    <div style={{ color: "#94a3b8", fontSize: "0.78rem" }}>Detections Found</div>
                  </div>
                  <div style={{ background: "#0a0a0f", borderRadius: "8px", padding: "1rem", textAlign: "center" }}>
                    <div style={{ fontSize: "1.5rem", fontWeight: "700", color: (result.detections?.length || 0) > 0 ? "#ef4444" : "#22c55e" }}>
                      {result.detections && result.detections.length > 0
                        /* FIX: confidence is already a percentage (e.g. 87.5), no need to multiply by 100 */
                        ? Math.max(...result.detections.map((d: any) => parseFloat(d.confidence || d.conf || 0))).toFixed(1) + "%"
                        : "0%"
                      }
                    </div>
                    <div style={{ color: "#94a3b8", fontSize: "0.78rem" }}>Highest Confidence</div>
                  </div>
                  <div style={{ background: "#0a0a0f", borderRadius: "8px", padding: "1rem", textAlign: "center" }}>
                    <div style={{ fontSize: "1.5rem", fontWeight: "700", color: (result.detections?.length || 0) > 0 ? "#f59e0b" : "#22c55e" }}>
                      {(result.detections?.length || 0) > 0 ? "⚠ THREAT" : "✓ SAFE"}
                    </div>
                    <div style={{ color: "#94a3b8", fontSize: "0.78rem" }}>Threat Status</div>
                  </div>
                </div>

                {/* Individual detections */}
                {result.detections && result.detections.length > 0 ? (
                  <div style={{ marginBottom: "1.5rem" }}>
                    <div style={{ color: "#94a3b8", fontSize: "0.82rem", marginBottom: "0.75rem" }}>Detected Items:</div>
                    {result.detections.map((d: any, i: number) => (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.75rem 1rem", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "8px", marginBottom: "0.5rem" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                          <span style={{ fontSize: "1.2rem" }}>⚠️</span>
                          {/* FIX: backend returns d.class_name, added as first priority */}
                          <span style={{ fontWeight: "600", color: "#fff" }}>
                            {d.class_name || d.class || d.label || d.weapon_type || "Weapon"}
                          </span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                          {/* Confidence bar — FIX: confidence is already %, use Math.min to cap at 100 */}
                          <div style={{ width: "120px", height: "8px", background: "#1e2433", borderRadius: "999px", overflow: "hidden" }}>
                            <div style={{
                              height: "100%",
                              width: Math.min(parseFloat(d.confidence || d.conf || 0), 100).toFixed(0) + "%",
                              background: "#ef4444",
                              borderRadius: "999px"
                            }} />
                          </div>
                          {/* FIX: don't multiply by 100, confidence already is a percentage */}
                          <span style={{ color: "#ef4444", fontWeight: "700", fontSize: "0.95rem", minWidth: "50px", textAlign: "right" }}>
                            {parseFloat(d.confidence || d.conf || 0).toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ padding: "1.5rem", background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: "8px", textAlign: "center", marginBottom: "1.5rem" }}>
                    <span style={{ color: "#22c55e", fontWeight: "600" }}>✓ No weapons detected in image</span>
                  </div>
                )}

                {/* Annotated image — FIX: handle raw base64 without data: prefix */}
                {(result.annotated_image || result.image_url) && (
                  <div style={{ marginBottom: "1.5rem" }}>
                    <div style={{ color: "#94a3b8", fontSize: "0.82rem", marginBottom: "0.5rem" }}>Annotated Image:</div>
                    <img
                      src={
                        result.annotated_image
                          ? result.annotated_image.startsWith("data:")
                            ? result.annotated_image
                            : `data:image/png;base64,${result.annotated_image}`
                          : result.image_url.startsWith("data:")
                            ? result.image_url
                            : `data:image/png;base64,${result.image_url}`
                      }
                      style={{ width: "100%", maxHeight: "400px", objectFit: "contain", borderRadius: "8px", border: "1px solid #1e2433" }}
                      alt="Detection result"
                    />
                  </div>
                )}

                {/* Download Report Button */}
                <button onClick={() => handleDownloadReport()} style={{ width: "100%", padding: "0.85rem", background: "linear-gradient(135deg,#1d4ed8,#7c3aed)", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "600", fontSize: "0.95rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
                  ↓ Download Detection Report (PDF)
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}