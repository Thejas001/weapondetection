"use client"

import { Users, ScanLine, Bell, AlertTriangle, Camera, ShieldCheck } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts"

const stats = [
  { label: "Total Users", value: "128", icon: Users, color: "text-primary", bg: "bg-primary/10" },
  { label: "Total Detections", value: "1,247", icon: ScanLine, color: "text-chart-2", bg: "bg-chart-2/10" },
  { label: "Active Alerts", value: "5", icon: Bell, color: "text-warning", bg: "bg-warning/10" },
  { label: "High Threat Alerts", value: "2", icon: AlertTriangle, color: "text-destructive", bg: "bg-destructive/10" },
]

const weeklyData = [
  { day: "Mon", detections: 18, alerts: 3 },
  { day: "Tue", detections: 25, alerts: 5 },
  { day: "Wed", detections: 12, alerts: 2 },
  { day: "Thu", detections: 30, alerts: 7 },
  { day: "Fri", detections: 22, alerts: 4 },
  { day: "Sat", detections: 8, alerts: 1 },
  { day: "Sun", detections: 5, alerts: 0 },
]

const weaponDistribution = [
  { name: "Handgun", value: 520, color: "oklch(0.55 0.22 25)" },
  { name: "Knife", value: 410, color: "oklch(0.75 0.15 65)" },
  { name: "Rifle", value: 180, color: "oklch(0.6 0.18 250)" },
  { name: "Other", value: 137, color: "oklch(0.65 0.15 200)" },
]

const recentAlerts = [
  { id: 1, type: "Handgun", location: "CAM 3 - Main Entrance", time: "2 min ago", threat: "High", cameraId: "CAM-003" },
  { id: 2, type: "Knife", location: "CAM 7 - Parking Lot", time: "15 min ago", threat: "Medium", cameraId: "CAM-007" },
  { id: 3, type: "Handgun", location: "CAM 1 - Lobby", time: "1 hour ago", threat: "High", cameraId: "CAM-001" },
  { id: 4, type: "Knife", location: "CAM 5 - Corridor B", time: "3 hours ago", threat: "Low", cameraId: "CAM-005" },
  { id: 5, type: "Rifle", location: "CAM 4 - Back Entrance", time: "5 hours ago", threat: "High", cameraId: "CAM-004" },
]

const recentActivity = [
  { id: 1, event: "User john@example.com registered", time: "5 min ago", type: "user" },
  { id: 2, event: "CAM-003 triggered weapon alert", time: "12 min ago", type: "alert" },
  { id: 3, event: "Admin approved user sarah@police.gov", time: "30 min ago", type: "admin" },
  { id: 4, event: "Model retrained - accuracy 96.8%", time: "1 hour ago", type: "system" },
  { id: 5, event: "CAM-004 went offline", time: "2 hours ago", type: "camera" },
  { id: 6, event: "Police alert sent for detection #1204", time: "3 hours ago", type: "police" },
]

function getThreatBadge(threat: string) {
  switch (threat) {
    case "High":
      return <Badge className="bg-destructive/15 text-destructive border-destructive/20 hover:bg-destructive/15">High</Badge>
    case "Medium":
      return <Badge className="bg-warning/15 text-warning border-warning/20 hover:bg-warning/15">Medium</Badge>
    case "Low":
      return <Badge className="bg-success/15 text-success border-success/20 hover:bg-success/15">Low</Badge>
    default:
      return null
  }
}

function getActivityIcon(type: string) {
  switch (type) {
    case "user": return <Users className="w-3.5 h-3.5 text-primary" />
    case "alert": return <AlertTriangle className="w-3.5 h-3.5 text-destructive" />
    case "admin": return <ShieldCheck className="w-3.5 h-3.5 text-success" />
    case "system": return <ScanLine className="w-3.5 h-3.5 text-chart-2" />
    case "camera": return <Camera className="w-3.5 h-3.5 text-warning" />
    case "police": return <Bell className="w-3.5 h-3.5 text-primary" />
    default: return null
  }
}

const CustomTooltipContent = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string; color: string }>; label?: string }) => {
  if (!active || !payload) return null
  return (
    <div className="rounded-lg border border-border bg-card p-3 shadow-lg">
      <p className="text-xs font-medium text-foreground mb-1">{label}</p>
      {payload.map((entry, idx) => (
        <p key={idx} className="text-xs text-muted-foreground">
          {entry.name}: <span className="font-mono font-bold" style={{ color: entry.color }}>{entry.value}</span>
        </p>
      ))}
    </div>
  )
}

export default function AdminDashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground tracking-tight">Admin Dashboard</h2>
        <p className="text-sm text-muted-foreground">System-wide security monitoring and management overview</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="bg-card border-border">
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <div className={`flex items-center justify-center w-10 h-10 rounded-lg ${stat.bg}`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-muted-foreground">{stat.label}</span>
                  <span className="text-2xl font-bold font-mono text-card-foreground">{stat.value}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Detection Bar Chart */}
        <Card className="bg-card border-border lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">Weekly Detection Analytics</CardTitle>
            <p className="text-xs text-muted-foreground">Detections and alerts this week</p>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0.01 260)" />
                  <XAxis dataKey="day" tick={{ fill: "oklch(0.65 0 0)", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "oklch(0.65 0 0)", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltipContent />} />
                  <Bar dataKey="detections" name="Detections" fill="oklch(0.6 0.18 250)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="alerts" name="Alerts" fill="oklch(0.55 0.22 25)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Weapon Distribution Pie */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">Weapon Distribution</CardTitle>
            <p className="text-xs text-muted-foreground">All-time detection breakdown</p>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={weaponDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {weaponDistribution.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: "oklch(0.17 0.008 260)", border: "1px solid oklch(0.25 0.01 260)", borderRadius: "8px", color: "oklch(0.95 0 0)" }}
                    itemStyle={{ color: "oklch(0.85 0 0)" }}
                  />
                  <Legend
                    formatter={(value) => <span className="text-xs text-muted-foreground">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Alerts & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Alerts */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">Recent Alerts</CardTitle>
            <p className="text-xs text-muted-foreground">Latest security alerts</p>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex flex-col gap-3">
              {recentAlerts.map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 border border-border">
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-card-foreground">{alert.type} Detected</span>
                      {getThreatBadge(alert.threat)}
                    </div>
                    <p className="text-xs text-muted-foreground">{alert.location}</p>
                  </div>
                  <div className="flex flex-col items-end gap-0.5">
                    <span className="text-[10px] font-mono text-muted-foreground">{alert.cameraId}</span>
                    <span className="text-xs text-muted-foreground">{alert.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Activity Feed */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">Activity Feed</CardTitle>
            <p className="text-xs text-muted-foreground">Recent system events</p>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex flex-col gap-3">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 border border-border">
                  <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-secondary shrink-0">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-card-foreground truncate">{activity.event}</p>
                    <span className="text-xs text-muted-foreground">{activity.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
