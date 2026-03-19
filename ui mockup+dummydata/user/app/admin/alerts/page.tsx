"use client"

import { useState } from "react"
import {
  Search,
  Filter,
  Check,
  AlertTriangle,
  Bell,
  Trash2,
  CheckCircle2,
  Siren,
  MapPin,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { toast } from "sonner"

interface AdminAlert {
  id: number
  time: string
  type: string
  cameraId: string
  location: string
  confidence: number
  threatLevel: "High" | "Medium" | "Low"
  status: "critical" | "warning" | "acknowledged" | "resolved"
}

const initialAlerts: AdminAlert[] = [
  { id: 1, time: "2026-02-22 14:32:05", type: "Handgun", cameraId: "CAM-003", location: "Main Entrance", confidence: 94.2, threatLevel: "High", status: "critical" },
  { id: 2, time: "2026-02-22 14:15:22", type: "Knife", cameraId: "CAM-007", location: "Parking Lot B", confidence: 87.5, threatLevel: "Medium", status: "warning" },
  { id: 3, time: "2026-02-22 13:48:11", type: "Handgun", cameraId: "CAM-001", location: "Lobby Area", confidence: 91.8, threatLevel: "High", status: "critical" },
  { id: 4, time: "2026-02-22 12:30:44", type: "Knife", cameraId: "CAM-005", location: "Side Gate", confidence: 78.3, threatLevel: "Low", status: "acknowledged" },
  { id: 5, time: "2026-02-22 11:05:33", type: "Handgun", cameraId: "CAM-002", location: "Lobby Area", confidence: 96.1, threatLevel: "High", status: "resolved" },
  { id: 6, time: "2026-02-22 09:22:18", type: "Rifle", cameraId: "CAM-004", location: "Back Entrance", confidence: 89.4, threatLevel: "High", status: "resolved" },
  { id: 7, time: "2026-02-21 23:45:02", type: "Knife", cameraId: "CAM-006", location: "Rear Exit", confidence: 72.1, threatLevel: "Low", status: "acknowledged" },
  { id: 8, time: "2026-02-21 20:11:55", type: "Handgun", cameraId: "CAM-008", location: "Loading Dock", confidence: 95.7, threatLevel: "High", status: "resolved" },
]

function getStatusBadge(status: string) {
  switch (status) {
    case "critical": return <Badge className="bg-destructive/15 text-destructive border-destructive/20 hover:bg-destructive/15">Critical</Badge>
    case "warning": return <Badge className="bg-warning/15 text-warning border-warning/20 hover:bg-warning/15">Warning</Badge>
    case "acknowledged": return <Badge className="bg-primary/15 text-primary border-primary/20 hover:bg-primary/15">Acknowledged</Badge>
    case "resolved": return <Badge className="bg-success/15 text-success border-success/20 hover:bg-success/15">Resolved</Badge>
    default: return null
  }
}

function getThreatBadge(threat: string) {
  switch (threat) {
    case "High": return <Badge className="bg-destructive/15 text-destructive border-destructive/20 hover:bg-destructive/15">High</Badge>
    case "Medium": return <Badge className="bg-warning/15 text-warning border-warning/20 hover:bg-warning/15">Medium</Badge>
    case "Low": return <Badge className="bg-success/15 text-success border-success/20 hover:bg-success/15">Low</Badge>
    default: return null
  }
}

export default function AdminAlertsPage() {
  const [alerts, setAlerts] = useState<AdminAlert[]>(initialAlerts)
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterThreat, setFilterThreat] = useState("all")
  const [filterType, setFilterType] = useState("all")
  const [deleteDialog, setDeleteDialog] = useState<AdminAlert | null>(null)

  const filteredAlerts = alerts.filter((a) => {
    const matchesSearch = a.location.toLowerCase().includes(search.toLowerCase()) || a.type.toLowerCase().includes(search.toLowerCase()) || a.cameraId.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = filterStatus === "all" || a.status === filterStatus
    const matchesThreat = filterThreat === "all" || a.threatLevel === filterThreat
    const matchesType = filterType === "all" || a.type === filterType
    return matchesSearch && matchesStatus && matchesThreat && matchesType
  })

  const acknowledgeAlert = (id: number) => {
    setAlerts((prev) => prev.map((a) => a.id === id ? { ...a, status: "acknowledged" as const } : a))
  }

  const resolveAlert = (id: number) => {
    setAlerts((prev) => prev.map((a) => a.id === id ? { ...a, status: "resolved" as const } : a))
  }

  const deleteAlert = (id: number) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id))
    setDeleteDialog(null)
  }

  const notifyPolice = (alert: AdminAlert) => {
    toast.success(`Police notified for ${alert.type} detection at ${alert.location} (${alert.cameraId})`)
  }

  const criticalCount = alerts.filter((a) => a.status === "critical").length
  const warningCount = alerts.filter((a) => a.status === "warning").length
  const highThreatCount = alerts.filter((a) => a.threatLevel === "High" && (a.status === "critical" || a.status === "warning")).length

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-semibold text-foreground tracking-tight">Alerts Management</h2>
          <p className="text-sm text-muted-foreground">Monitor, manage, and escalate security alerts</p>
        </div>
        <div className="flex items-center gap-2">
          {criticalCount > 0 && (
            <Badge className="bg-destructive/15 text-destructive border-destructive/20 hover:bg-destructive/15">
              <AlertTriangle className="w-3 h-3 mr-1" />{criticalCount} Critical
            </Badge>
          )}
          {highThreatCount > 0 && (
            <Badge className="bg-warning/15 text-warning border-warning/20 hover:bg-warning/15">
              <Bell className="w-3 h-3 mr-1" />{highThreatCount} High Threat
            </Badge>
          )}
        </div>
      </div>

      {/* Filters */}
      <Card className="bg-card border-border">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search by location, type, camera..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-secondary border-border text-foreground placeholder:text-muted-foreground" />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Filter className="w-4 h-4 text-muted-foreground shrink-0" />
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[130px] bg-secondary border-border text-foreground"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="acknowledged">Acknowledged</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterThreat} onValueChange={setFilterThreat}>
                <SelectTrigger className="w-[120px] bg-secondary border-border text-foreground"><SelectValue placeholder="Threat" /></SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="all">All Threats</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-[120px] bg-secondary border-border text-foreground"><SelectValue placeholder="Type" /></SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="Handgun">Handgun</SelectItem>
                  <SelectItem value="Knife">Knife</SelectItem>
                  <SelectItem value="Rifle">Rifle</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Alerts Table */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-0">
          <CardTitle className="text-sm font-medium text-card-foreground">All Alerts ({filteredAlerts.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0 pt-4">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">Time</TableHead>
                  <TableHead className="text-muted-foreground">Type</TableHead>
                  <TableHead className="text-muted-foreground">Camera</TableHead>
                  <TableHead className="text-muted-foreground hidden md:table-cell">
                    <div className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />Location</div>
                  </TableHead>
                  <TableHead className="text-muted-foreground hidden sm:table-cell">Confidence</TableHead>
                  <TableHead className="text-muted-foreground">Threat</TableHead>
                  <TableHead className="text-muted-foreground">Status</TableHead>
                  <TableHead className="text-muted-foreground text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAlerts.map((alert) => (
                  <TableRow key={alert.id} className={`border-border ${alert.status === "critical" ? "bg-destructive/5 hover:bg-destructive/10" : "hover:bg-secondary/50"}`}>
                    <TableCell className="text-sm font-mono text-card-foreground">{alert.time.split(" ")[1]}</TableCell>
                    <TableCell className="text-sm font-medium text-card-foreground">{alert.type}</TableCell>
                    <TableCell className="text-sm font-mono text-primary">{alert.cameraId}</TableCell>
                    <TableCell className="text-sm text-muted-foreground hidden md:table-cell">{alert.location}</TableCell>
                    <TableCell className="text-sm font-mono text-card-foreground hidden sm:table-cell">{alert.confidence}%</TableCell>
                    <TableCell>{getThreatBadge(alert.threatLevel)}</TableCell>
                    <TableCell>{getStatusBadge(alert.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {(alert.status === "critical" || alert.status === "warning") && (
                          <>
                            <Button size="sm" variant="ghost" onClick={() => acknowledgeAlert(alert.id)} className="text-primary hover:text-primary hover:bg-primary/10 text-xs">
                              <Check className="w-3 h-3 mr-1" />Ack
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => notifyPolice(alert)} className="text-chart-2 hover:text-chart-2 hover:bg-chart-2/10 text-xs">
                              <Siren className="w-3 h-3 mr-1" />Police
                            </Button>
                          </>
                        )}
                        {alert.status === "acknowledged" && (
                          <Button size="sm" variant="ghost" onClick={() => resolveAlert(alert.id)} className="text-success hover:text-success hover:bg-success/10 text-xs">
                            <CheckCircle2 className="w-3 h-3 mr-1" />Resolve
                          </Button>
                        )}
                        <Button size="sm" variant="ghost" onClick={() => setDeleteDialog(alert)} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteDialog} onOpenChange={(v) => { if (!v) setDeleteDialog(null) }}>
        <DialogContent className="bg-card border-border text-card-foreground max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-card-foreground">Delete Alert</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">Are you sure you want to delete this alert? ({deleteDialog?.type} detected at {deleteDialog?.location})</p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteDialog(null)} className="border-border text-foreground hover:bg-secondary">Cancel</Button>
            <Button onClick={() => deleteDialog && deleteAlert(deleteDialog.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
