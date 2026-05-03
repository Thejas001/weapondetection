"use client"

const NAV = [
  { label: "Dashboard", path: "/dashboard", icon: "D" },
  { label: "Users", path: "/users", icon: "U" },
  { label: "Alerts", path: "/alerts", icon: "A" },
  { label: "Detections", path: "/detections", icon: "V" },
  { label: "Configuration", path: "/configuration", icon: "G" },
  { label: "System Logs", path: "/system-logs", icon: "L" },
  { label: "Profile", path: "/profile", icon: "P" },
]

export default function Sidebar({ active }: { active: string }) {
  const logout = async () => {
    await fetch(`http://${window.location.hostname}:5000/api/logout`, { method: "POST", credentials: "include" })
    window.location.href = `http://${window.location.hostname}:5000`
  }

  return (
    <div style={{ width: "220px", minWidth: "220px", background: "#0d1117", borderRight: "1px solid #1e2433", display: "flex", flexDirection: "column", minHeight: "100vh", position: "sticky", top: 0 }}>
      <div style={{ padding: "1.2rem 1rem", display: "flex", alignItems: "center", gap: "10px", borderBottom: "1px solid #1e2433", marginBottom: "0.5rem" }}>
        <div style={{ width: "34px", height: "34px", background: "#1d4ed8", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: "700", fontSize: "1.1rem" }}>AD</div>
        <div>
          <div style={{ color: "#fff", fontWeight: "700", fontSize: "0.95rem" }}>SentinelAI</div>
          <div style={{ color: "#94a3b8", fontSize: "0.7rem" }}>Admin Panel</div>
        </div>
      </div>
      <div style={{ padding: "0.75rem 1rem 0.3rem", color: "#94a3b8", fontSize: "0.68rem", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase" }}>Navigation</div>
      <div style={{ flex: 1 }}>
        {NAV.map((item) => (
          <div
            key={item.path}
            onClick={() => window.location.href = item.path}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "0.6rem 0.75rem",
              margin: "0.1rem 0.5rem",
              borderRadius: "8px",
              cursor: "pointer",
              background: active === item.path ? "#1d4ed8" : "transparent",
              color: active === item.path ? "#fff" : "#94a3b8",
              fontSize: "0.88rem",
              fontWeight: active === item.path ? "600" : "400",
              transition: "background 0.15s",
            }}
          >
            <span style={{ width: "18px", display: "inline-flex", justifyContent: "center", color: active === item.path ? "#fff" : "#64748b", fontWeight: "700" }}>{item.icon}</span>
            <span>{item.label}</span>
          </div>
        ))}
      </div>
      <div style={{ padding: "0.75rem 1rem", borderTop: "1px solid #1e2433" }}>
        <button onClick={logout} style={{ width: "100%", padding: "0.55rem", background: "transparent", border: "1px solid #1e2433", borderRadius: "8px", color: "#94a3b8", cursor: "pointer", fontSize: "0.82rem" }}>Logout</button>
        <div style={{ color: "#4b5563", fontSize: "0.65rem", textAlign: "center", marginTop: "0.5rem" }}>© 2024 SentinelAI Security</div>
      </div>
    </div>
  )
}
