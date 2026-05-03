"use client"
import { useEffect, useState } from "react"
import Sidebar from "@/components/Sidebar"
import TopBar from "@/components/TopBar"

const emptyForm = {
  full_name: "",
  username: "",
  password: "",
  role: "police",
  email: "",
}

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState("")
  const [err, setErr] = useState("")
  const [form, setForm] = useState(emptyForm)
  const [creating, setCreating] = useState(false)

  const load = () => {
    fetch(`http://${window.location.hostname}:5000/api/users`, { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        setUsers(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  useEffect(load, [])

  const remove = async (id: number) => {
    if (!confirm("Delete this user?")) return
    const res = await fetch(`http://${window.location.hostname}:5000/api/users/${id}`, {
      method: "DELETE",
      credentials: "include",
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok && data.success) {
      setMsg("User deleted")
      setErr("")
      load()
      return
    }
    setErr(data.error || "Failed to delete user")
  }

  const createUser = async (e: any) => {
    e.preventDefault()
    setCreating(true)
    setMsg("")
    setErr("")
    try {
      const res = await fetch(`http://${window.location.hostname}:5000/api/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ...form,
          username: form.username.trim().toLowerCase(),
          email: form.email.trim() || `${form.username.trim().toLowerCase()}@sentinel.local`,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        setErr(data.error || "Failed to create user")
        return
      }
      setMsg(`${data.user.role.toUpperCase()} credentials created for ${data.user.username}`)
      setForm(emptyForm)
      load()
    } catch {
      setErr("Cannot connect to Flask server")
    } finally {
      setCreating(false)
    }
  }

  const roleColor = (role: string) => role === "admin" ? "#1d4ed8" : role === "police" ? "#7c3aed" : "#22c55e"

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0d1117", fontFamily: "Inter,system-ui,sans-serif", color: "#fff" }}>
      <Sidebar active="/users" />
      <div style={{ flex: 1, overflow: "auto" }}>
        <TopBar title="User Management" />
        <div style={{ padding: "2rem" }}>
          <h1 style={{ fontSize: "1.5rem", fontWeight: "700", marginBottom: "0.3rem" }}>User Management</h1>
          <p style={{ color: "#94a3b8", marginBottom: "1.5rem", fontSize: "0.9rem" }}>Create police credentials from admin and manage active accounts.</p>

          {msg && <div style={{ background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)", borderRadius: "8px", padding: "0.75rem", color: "#86efac", fontSize: "0.85rem", marginBottom: "1rem" }}>{msg}</div>}
          {err && <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "8px", padding: "0.75rem", color: "#fca5a5", fontSize: "0.85rem", marginBottom: "1rem" }}>{err}</div>}

          <div style={{ display: "grid", gridTemplateColumns: "360px 1fr", gap: "1.25rem" }}>
            <div style={{ background: "#161b22", border: "1px solid #1e2433", borderRadius: "12px", padding: "1.25rem", alignSelf: "start" }}>
              <div style={{ fontWeight: "700", marginBottom: "0.35rem" }}>Create Account</div>
              <div style={{ color: "#94a3b8", fontSize: "0.82rem", marginBottom: "1rem" }}>Use this to create police logins and share the credentials with the officer.</div>

              <form onSubmit={createUser}>
                <div style={{ marginBottom: "0.85rem" }}>
                  <label style={{ display: "block", color: "#94a3b8", fontSize: "0.78rem", marginBottom: "0.35rem" }}>Full Name</label>
                  <input value={form.full_name} onChange={(e) => setForm((prev) => ({ ...prev, full_name: e.target.value }))} required style={{ width: "100%", padding: "0.72rem 0.9rem", background: "#0d1117", border: "1px solid #1e2433", borderRadius: "8px", color: "#fff", fontSize: "0.93rem", outline: "none", boxSizing: "border-box" }} />
                </div>
                <div style={{ marginBottom: "0.85rem" }}>
                  <label style={{ display: "block", color: "#94a3b8", fontSize: "0.78rem", marginBottom: "0.35rem" }}>Username</label>
                  <input value={form.username} onChange={(e) => setForm((prev) => ({ ...prev, username: e.target.value }))} required style={{ width: "100%", padding: "0.72rem 0.9rem", background: "#0d1117", border: "1px solid #1e2433", borderRadius: "8px", color: "#fff", fontSize: "0.93rem", outline: "none", boxSizing: "border-box" }} />
                </div>
                <div style={{ marginBottom: "0.85rem" }}>
                  <label style={{ display: "block", color: "#94a3b8", fontSize: "0.78rem", marginBottom: "0.35rem" }}>Password</label>
                  <input type="text" value={form.password} onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))} required style={{ width: "100%", padding: "0.72rem 0.9rem", background: "#0d1117", border: "1px solid #1e2433", borderRadius: "8px", color: "#fff", fontSize: "0.93rem", outline: "none", boxSizing: "border-box" }} />
                </div>
                <div style={{ marginBottom: "0.85rem" }}>
                  <label style={{ display: "block", color: "#94a3b8", fontSize: "0.78rem", marginBottom: "0.35rem" }}>Role</label>
                  <select value={form.role} onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))} style={{ width: "100%", padding: "0.72rem 0.9rem", background: "#0d1117", border: "1px solid #1e2433", borderRadius: "8px", color: "#fff", fontSize: "0.93rem", outline: "none", boxSizing: "border-box" as any }}>
                    <option value="police">Police</option>
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div style={{ marginBottom: "1rem" }}>
                  <label style={{ display: "block", color: "#94a3b8", fontSize: "0.78rem", marginBottom: "0.35rem" }}>Email</label>
                  <input value={form.email} onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))} placeholder="Optional" style={{ width: "100%", padding: "0.72rem 0.9rem", background: "#0d1117", border: "1px solid #1e2433", borderRadius: "8px", color: "#fff", fontSize: "0.93rem", outline: "none", boxSizing: "border-box" }} />
                </div>
                <button type="submit" disabled={creating} style={{ width: "100%", padding: "0.78rem", background: creating ? "#374151" : "linear-gradient(135deg,#1d4ed8,#7c3aed)", color: "#fff", border: "none", borderRadius: "8px", fontSize: "0.95rem", fontWeight: "600", cursor: creating ? "not-allowed" : "pointer" }}>
                  {creating ? "Creating..." : "Create Credentials"}
                </button>
              </form>
            </div>

            <div style={{ background: "#161b22", border: "1px solid #1e2433", borderRadius: "12px", overflow: "hidden" }}>
              <div style={{ padding: "1rem 1.5rem", borderBottom: "1px solid #1e2433", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontWeight: "600" }}>All Users ({users.length})</span>
              </div>
              {loading ? (
                <div style={{ padding: "2rem", color: "#94a3b8", textAlign: "center" }}>Loading...</div>
              ) : (
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid #1e2433" }}>
                      {["Name/Email", "Username", "Role", "Status", "Created", "Actions"].map((heading) => (
                        <th key={heading} style={{ padding: "0.75rem 1rem", textAlign: "left", color: "#64748b", fontSize: "0.75rem", fontWeight: "700", textTransform: "uppercase" }}>{heading}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user: any, index: number) => (
                      <tr key={user.id} style={{ borderBottom: index < users.length - 1 ? "1px solid #1e2433" : "none" }}>
                        <td style={{ padding: "0.85rem 1rem" }}>
                          <div style={{ fontWeight: "600", fontSize: "0.9rem" }}>{user.full_name || user.username}</div>
                          <div style={{ color: "#64748b", fontSize: "0.78rem" }}>{user.email || ""}</div>
                        </td>
                        <td style={{ padding: "0.85rem 1rem", color: "#94a3b8", fontSize: "0.88rem" }}>{user.username}</td>
                        <td style={{ padding: "0.85rem 1rem" }}><span style={{ background: `${roleColor(user.role)}22`, color: roleColor(user.role), borderRadius: "999px", padding: "0.2rem 0.6rem", fontSize: "0.72rem", fontWeight: "700", textTransform: "uppercase" }}>{user.role}</span></td>
                        <td style={{ padding: "0.85rem 1rem" }}><span style={{ color: user.status === "active" ? "#22c55e" : "#f59e0b", fontSize: "0.82rem", fontWeight: "600" }}>● {user.status}</span></td>
                        <td style={{ padding: "0.85rem 1rem", color: "#64748b", fontSize: "0.8rem" }}>{user.created_at ? new Date(user.created_at).toLocaleDateString() : "—"}</td>
                        <td style={{ padding: "0.85rem 1rem" }}>
                          <button onClick={() => remove(user.id)} style={{ padding: "0.35rem 0.75rem", background: "rgba(239,68,68,0.15)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "6px", cursor: "pointer", fontSize: "0.78rem", fontWeight: "600" }}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
