"use client"

import { useState } from "react"
import {
  Search,
  Siren,
  Send,
  MapPin,
  Camera,
  Eye,
  CheckCircle2,
  Clock,
  AlertTriangle,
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
} from "@/components/ui/dialog"
import { toast } from "sonner"

interface PoliceAlert {
  id: number
  detectionId: number
  cameraId: string
  location: string
  type: string
  threatLevel: "High" | "Medium" | "Low"
  confidence: number
  sentAt: string
  status: "sent" | "acknowledged" | "action_taken"
  officerNote?: string
}

const initialPoliceAlerts: PoliceAlert[] = [
  { id: 1, detectionId: 1201, cameraId: "CAM-003", location: "Main Entrance", type: "Handgun", threatLevel: "High", confidence: 94.2, sentAt: "2026-02-22 14:33:00", status: "sent" },
  { id: 2, detectionId: 1198, cameraId: "CAM-001", location: "Lobby Area", type: "Handgun", threatLevel: "High", confidence: 91.8, sentAt: "2026-02-22 13:49:00", status: "acknowledged", officerNote: "Unit dispatched to location" },
  { id: 3, detectionId: 1190, cameraId: "CAM-002", location: "Lobby Area", type: "Handgun", threatLevel: "High", confidence: 96.1, sentAt: "2026-02-22 11:06:00", status: "action_taken", officerNote: "Suspect apprehended, weapon confiscated" },
  { id: 4, detectionId: 1185, cameraId: "CAM-004", location: "Back Entrance", type: "Rifle", threatLevel: "High", confidence: 89.4, sentAt: "2026-02-22 09:23:00", status: "action_taken", officerNote: "False alarm - security drill equipment" },
  { id: 5, detectionId: 1172, cameraId: "CAM-008", location: "Loading Dock", type: "Handgun", threatLevel: "High", confidence: 95.7, sentAt: "2026-02-21 20:12:00", status: "action_taken", officerNote: "Area cleared, suspect fled scene" },
]

function getPoliceStatusBadge(status: string) {
  switch (status) {
    case "sent":
      return (
        <Badge className="bg-warning/15 text-warning border-warning/20 hover:bg-warning/15">
          <Send className="w-3 h-3 mr-1" />Sent
        </Badge>
      )
    case "acknowledged":
      return (
        <Badge className="bg-primary/15 text-primary border-primary/20 hover:bg-primary/15">
          <Eye className="w-3 h-3 mr-1" />Acknowledged
        </Badge>
      )
    case "action_taken":
      return (
        <Badge className="bg-success/15 text-success border-success/20 hover:bg-success/15">
          <CheckCircle2 className="w-3 h-3 mr-1" />Action Taken
        </Badge>
      )
    default:
      return null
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

export default function PoliceAlertsPage() {
  const [alerts] = useState<PoliceAlert[]>(initialPoliceAlerts)
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [selectedAlert, setSelectedAlert] = useState<PoliceAlert | null>(null)

  const filteredAlerts = alerts.filter((a) => {
    const matchesSearch = a.location.toLowerCase().includes(search.toLowerCase()) || a.cameraId.toLowerCase().includes(search.toLowerCase()) || a.type.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = filterStatus === "all" || a.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const resendAlert = (alert: PoliceAlert) => {
    toast.success(`Alert resent to police for detection #${alert.detectionId} at ${alert.location}`)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-semibold text-foreground tracking-tight">Police Alert Integration</h2>
          <p className="text-sm text-muted-foreground">Track alerts sent to law enforcement</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className="bg-warning/15 text-warning border-warning/20 hover:bg-warning/15">
            <Clock className="w-3 h-3 mr-1" />{alerts.filter((a) => a.status === "sent").length} Pending
          </Badge>
          <Badge className="bg-success/15 text-success border-success/20 hover:bg-success/15">
            <CheckCircle2 className="w-3 h-3 mr-1" />{alerts.filter((a) => a.status === "action_taken").length} Resolved
          </Badge>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Sent</p>
            <p className="text-2xl font-bold text-card-foreground font-mono">{alerts.length}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Awaiting Response</p>
            <p className="text-2xl font-bold text-warning font-mono">{alerts.filter((a) => a.status === "sent").length}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Action Taken</p>
            <p className="text-2xl font-bold text-success font-mono">{alerts.filter((a) => a.status === "action_taken").length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-card border-border">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search police alerts..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-secondary border-border text-foreground placeholder:text-muted-foreground" />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[150px] bg-secondary border-border text-foreground"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent className="bg-card border-border">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="acknowledged">Acknowledged</SelectItem>
                <SelectItem value="action_taken">Action Taken</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-0">
          <CardTitle className="text-sm font-medium text-card-foreground">Police Alerts ({filteredAlerts.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0 pt-4">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">Detection #</TableHead>
                  <TableHead className="text-muted-foreground">
                    <div className="flex items-center gap-1"><Camera className="w-3.5 h-3.5" />Camera</div>
                  </TableHead>
                  <TableHead className="text-muted-foreground hidden md:table-cell">
                    <div className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />Location</div>
                  </TableHead>
                  <TableHead className="text-muted-foreground">Type</TableHead>
                  <TableHead className="text-muted-foreground hidden sm:table-cell">Threat</TableHead>
                  <TableHead className="text-muted-foreground hidden lg:table-cell">Sent At</TableHead>
                  <TableHead className="text-muted-foreground">Status</TableHead>
                  <TableHead className="text-muted-foreground text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAlerts.map((alert) => (
                  <TableRow key={alert.id} className={`border-border ${alert.status === "sent" ? "bg-warning/5 hover:bg-warning/10" : "hover:bg-secondary/50"}`}>
                    <TableCell className="text-sm font-mono font-medium text-card-foreground">#{alert.detectionId}</TableCell>
                    <TableCell className="text-sm font-mono text-primary">{alert.cameraId}</TableCell>
                    <TableCell className="text-sm text-muted-foreground hidden md:table-cell">{alert.location}</TableCell>
                    <TableCell className="text-sm font-medium text-card-foreground">{alert.type}</TableCell>
                    <TableCell className="hidden sm:table-cell">{getThreatBadge(alert.threatLevel)}</TableCell>
                    <TableCell className="text-sm font-mono text-muted-foreground hidden lg:table-cell">{alert.sentAt.split(" ")[1]}</TableCell>
                    <TableCell>{getPoliceStatusBadge(alert.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button size="sm" variant="ghost" onClick={() => setSelectedAlert(alert)} className="text-primary hover:text-primary hover:bg-primary/10 text-xs">
                          <Eye className="w-3 h-3 mr-1" />Details
                        </Button>
                        {alert.status === "sent" && (
                          <Button size="sm" variant="ghost" onClick={() => resendAlert(alert)} className="text-warning hover:text-warning hover:bg-warning/10 text-xs">
                            <Send className="w-3 h-3 mr-1" />Resend
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={!!selectedAlert} onOpenChange={() => setSelectedAlert(null)}>
        <DialogContent className="bg-card border-border text-card-foreground max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-card-foreground">
              <Siren className="w-5 h-5 text-primary" />
              Police Alert Details
            </DialogTitle>
          </DialogHeader>
          {selectedAlert && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 border border-border">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-destructive/15">
                  <AlertTriangle className="w-5 h-5 text-destructive" />
                </div>
                <div>
                  <p className="text-sm font-medium">{selectedAlert.type} Detected</p>
                  <p className="text-xs text-muted-foreground">Detection #{selectedAlert.detectionId}</p>
                </div>
                {getPoliceStatusBadge(selectedAlert.status)}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1 p-3 rounded-lg bg-secondary/50 border border-border">
                  <span className="text-xs text-muted-foreground">Camera ID</span>
                  <span className="text-sm font-mono font-medium text-primary">{selectedAlert.cameraId}</span>
                </div>
                <div className="flex flex-col gap-1 p-3 rounded-lg bg-secondary/50 border border-border">
                  <span className="text-xs text-muted-foreground">Location</span>
                  <span className="text-sm font-medium">{selectedAlert.location}</span>
                </div>
                <div className="flex flex-col gap-1 p-3 rounded-lg bg-secondary/50 border border-border">
                  <span className="text-xs text-muted-foreground">Threat Level</span>
                  <div className="mt-0.5">{getThreatBadge(selectedAlert.threatLevel)}</div>
                </div>
                <div className="flex flex-col gap-1 p-3 rounded-lg bg-secondary/50 border border-border">
                  <span className="text-xs text-muted-foreground">Confidence</span>
                  <span className="text-sm font-mono font-bold">{selectedAlert.confidence}%</span>
                </div>
              </div>

              <div className="flex flex-col gap-1 p-3 rounded-lg bg-secondary/50 border border-border">
                <span className="text-xs text-muted-foreground">Detection Image</span>
                <div className="mt-1 h-32 rounded-lg bg-background/50 border border-border flex items-center justify-center">
                  <span className="text-xs text-muted-foreground">Detection snapshot from {selectedAlert.cameraId}</span>
                </div>
              </div>

              {selectedAlert.officerNote && (
                <div className="flex flex-col gap-1 p-3 rounded-lg bg-primary/5 border border-primary/20">
                  <span className="text-xs text-primary font-medium">Officer Response</span>
                  <span className="text-sm text-foreground">{selectedAlert.officerNote}</span>
                </div>
              )}

              <div className="text-xs text-muted-foreground">Sent at: {selectedAlert.sentAt}</div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
