"use client"
import { useState, useRef } from "react"
import Sidebar from "@/components/Sidebar"

export default function VideoDetectionPage() {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  const detect = async () => {
    if (!file) { setError("Please select a video file"); return }
    setLoading(true); setError(""); setResult(null)
    try {
      const fd = new FormData()
      fd.append("file", file)
      // FIX: Added "Accept: application/json" so Flask returns JSON instead of HTML
      let res = await fetch(`http://${window.location.hostname}:5000/predict_img`, {
        method: "POST",
        credentials: "include",
        headers: { "Accept": "application/json" },
        body: fd
      })
      if (!res.ok) {
        res = await fetch(`http://${window.location.hostname}:5000/image`, {
          method: "POST",
          credentials: "include",
          headers: { "Accept": "application/json" },
          body: fd
        })
      }
      if (!res.ok) { setError(`Upload failed (${res.status})`); setLoading(false); return }
      const ct = res.headers.get("content-type") || ""
      if (ct.includes("json")) {
        const d = await res.json(); setResult(d)
      } else {
        const text = await res.text()
        const detected = text.includes("DETECTED") || text.includes("weapon")
        setResult({ status: detected ? "DETECTED" : "NO WEAPON DETECTED", message: "Video analyzed by Flask server" })
      }
    } catch (e: any) { setError("Connection error: " + e.message) }
    finally { setLoading(false) }
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0a0a0f", fontFamily: "Inter,system-ui,sans-serif", color: "#fff" }}>
      <Sidebar activePath="/video-detection" />
      <div style={{ flex: 1, overflow: "auto", padding: "2rem" }}>
        <h1 style={{ fontSize: "1.6rem", fontWeight: "700", marginBottom: "0.3rem" }}>Video Detection</h1>
        <p style={{ color: "#94a3b8", marginBottom: "2rem", fontSize: "0.9rem" }}>Upload a video to detect weapons using AI</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
          <div style={{ background: "#111318", border: "1px solid #1e2433", borderRadius: "12px", padding: "1.5rem" }}>
            <div style={{ fontWeight: "600", marginBottom: "1rem" }}>Upload Video</div>
            <div onClick={() => inputRef.current?.click()} style={{ border: "2px dashed #1e2433", borderRadius: "10px", padding: "2.5rem", textAlign: "center", cursor: "pointer", background: "#0a0a0f", marginBottom: "1rem" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>🎬</div>
              <div style={{ color: file ? "#22c55e" : "#64748b", fontSize: "0.9rem", fontWeight: file ? "700" : "400" }}>{file ? file.name : "Click to select video"}</div>
              {file && <div style={{ color: "#4b5563", fontSize: "0.78rem", marginTop: "0.25rem" }}>{(file.size / 1024 / 1024).toFixed(2)} MB</div>}
              {!file && <div style={{ color: "#4b5563", fontSize: "0.75rem", marginTop: "0.25rem" }}>MP4, AVI, MOV</div>}
            </div>
            <input ref={inputRef} type="file" accept="video/*" style={{ display: "none" }} onChange={e => e.target.files?.[0] && setFile(e.target.files[0])} />
            {error && <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "8px", padding: "0.75rem", color: "#fca5a5", fontSize: "0.85rem", marginBottom: "0.75rem" }}>{error}</div>}
            <button onClick={detect} disabled={loading || !file} style={{ width: "100%", padding: "0.75rem", background: loading || !file ? "#374151" : "linear-gradient(135deg,#2563eb,#7c3aed)", color: "#fff", border: "none", borderRadius: "8px", cursor: loading || !file ? "not-allowed" : "pointer", fontWeight: "600", fontSize: "0.9rem" }}>
              {loading ? "🔄 Processing..." : "🎬 Detect Weapons"}
            </button>
            {loading && <div style={{ color: "#94a3b8", fontSize: "0.82rem", textAlign: "center", marginTop: "0.75rem" }}>⏳ This may take a minute for long videos...</div>}
          </div>
          <div style={{ background: "#111318", border: "1px solid #1e2433", borderRadius: "12px", padding: "1.5rem" }}>
            <div style={{ fontWeight: "600", marginBottom: "1rem" }}>Detection Results</div>
            {!result && !loading && <div style={{ color: "#4b5563", fontSize: "0.9rem", textAlign: "center", padding: "2rem 0" }}>Results will appear after analysis</div>}
            {loading && <div style={{ color: "#94a3b8", fontSize: "0.9rem", textAlign: "center", padding: "2rem 0" }}>🔄 Processing video frames...</div>}
            {result && (
              <div>
                {/* Status banner */}
                <div style={{
                  background: result.status === "DETECTED" ? "rgba(239,68,68,0.1)" : "rgba(34,197,94,0.1)",
                  border: `1px solid ${result.status === "DETECTED" ? "rgba(239,68,68,0.3)" : "rgba(34,197,94,0.3)"}`,
                  borderRadius: "8px", padding: "1rem", marginBottom: "1rem"
                }}>
                  <div style={{ fontWeight: "700", fontSize: "1rem", marginBottom: "0.25rem", color: result.status === "DETECTED" ? "#ef4444" : "#22c55e" }}>
                    {result.status === "DETECTED" ? "⚠ WEAPON DETECTED" : "✓ NO WEAPON DETECTED"}
                  </div>
                  <div style={{ color: "#94a3b8", fontSize: "0.85rem" }}>
                    {result.frames_processed ? `${result.frames_processed} frames processed · ${result.frames_with_detections || 0} with detections` : result.message || "Video analysis complete"}
                  </div>
                </div>

                {/* Stats */}
                {result.detection_count !== undefined && (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
                    <div style={{ background: "#0a0a0f", borderRadius: "8px", padding: "1rem", textAlign: "center" }}>
                      <div style={{ fontSize: "1.5rem", fontWeight: "700", color: result.detection_count > 0 ? "#ef4444" : "#22c55e" }}>{result.detection_count}</div>
                      <div style={{ color: "#94a3b8", fontSize: "0.78rem" }}>Total Detections</div>
                    </div>
                    <div style={{ background: "#0a0a0f", borderRadius: "8px", padding: "1rem", textAlign: "center" }}>
                      <div style={{ fontSize: "1.5rem", fontWeight: "700", color: result.detection_count > 0 ? "#f59e0b" : "#22c55e" }}>
                        {result.detection_count > 0 ? "⚠ THREAT" : "✓ SAFE"}
                      </div>
                      <div style={{ color: "#94a3b8", fontSize: "0.78rem" }}>Threat Status</div>
                    </div>
                  </div>
                )}

                {/* Individual detections */}
                {result.detections && result.detections.length > 0 && (
                  <div>
                    <div style={{ color: "#94a3b8", fontSize: "0.82rem", marginBottom: "0.5rem" }}>Detected Items:</div>
                    {result.detections.map((d: any, i: number) => (
                      <div key={i} style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "8px", padding: "0.75rem 1rem", marginBottom: "0.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          <span>⚠️</span>
                          {/* FIX: class_name first, then fallbacks */}
                          <span style={{ fontWeight: "600" }}>{d.class_name || d.class || d.label || "Weapon"}</span>
                          {d.count && <span style={{ color: "#94a3b8", fontSize: "0.78rem" }}>× {d.count}</span>}
                        </div>
                        {/* FIX: max_confidence for video (already %), no multiply by 100 */}
                        <span style={{ color: "#ef4444", fontWeight: "700" }}>
                          {parseFloat(d.max_confidence || d.confidence || d.conf || 0).toFixed(1)}%
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}