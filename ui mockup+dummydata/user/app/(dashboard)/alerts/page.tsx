"use client"

import { useState } from "react"
import { Search, Filter, Check, AlertTriangle, Bell } from "lucide-react"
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

interface Alert {
  id: number
  time: string
  type: string
  location: string
  confidence: number
  status: "critical" | "warning" | "acknowledged" | "resolved"
}

const initialAlerts: Alert[] = [
  {
    id: 1,
    time: "2026-02-22 14:32:05",
    type: "Handgun",
    location: "Camera 3 - Main Entrance",
    confidence: 94.2,
    status: "critical",
  },
  {
    id: 2,
    time: "2026-02-22 14:15:22",
    type: "Knife",
    location: "Camera 7 - Parking Lot",
    confidence: 87.5,
    status: "warning",
  },
  {
    id: 3,
    time: "2026-02-22 13:48:11",
    type: "Handgun",
    location: "Camera 1 - Lobby",
    confidence: 91.8,
    status: "critical",
  },
  {
    id: 4,
    time: "2026-02-22 12:30:44",
    type: "Knife",
    location: "Camera 5 - Corridor B",
    confidence: 78.3,
    status: "acknowledged",
  },
  {
    id: 5,
    time: "2026-02-22 11:05:33",
    type: "Handgun",
    location: "Camera 2 - Side Gate",
    confidence: 96.1,
    status: "resolved",
  },
  {
    id: 6,
    time: "2026-02-22 09:22:18",
    type: "Rifle",
    location: "Camera 4 - Back Entrance",
    confidence: 89.4,
    status: "resolved",
  },
  {
    id: 7,
    time: "2026-02-21 23:45:02",
    type: "Knife",
    location: "Camera 6 - Stairwell",
    confidence: 72.1,
    status: "acknowledged",
  },
  {
    id: 8,
    time: "2026-02-21 20:11:55",
    type: "Handgun",
    location: "Camera 8 - Loading Dock",
    confidence: 95.7,
    status: "resolved",
  },
]

function getStatusBadge(status: Alert["status"]) {
  switch (status) {
    case "critical":
      return (
        <Badge className="bg-destructive/15 text-destructive border-destructive/20 hover:bg-destructive/15">
          Critical
        </Badge>
      )
    case "warning":
      return (
        <Badge className="bg-warning/15 text-warning border-warning/20 hover:bg-warning/15">
          Warning
        </Badge>
      )
    case "acknowledged":
      return (
        <Badge className="bg-primary/15 text-primary border-primary/20 hover:bg-primary/15">
          Acknowledged
        </Badge>
      )
    case "resolved":
      return (
        <Badge className="bg-success/15 text-success border-success/20 hover:bg-success/15">
          Resolved
        </Badge>
      )
  }
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>(initialAlerts)
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterType, setFilterType] = useState("all")

  const filteredAlerts = alerts.filter((alert) => {
    const matchesSearch =
      alert.location.toLowerCase().includes(search.toLowerCase()) ||
      alert.type.toLowerCase().includes(search.toLowerCase())
    const matchesStatus =
      filterStatus === "all" || alert.status === filterStatus
    const matchesType = filterType === "all" || alert.type === filterType
    return matchesSearch && matchesStatus && matchesType
  })

  const acknowledgeAlert = (id: number) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "acknowledged" as const } : a))
    )
  }

  const criticalCount = alerts.filter((a) => a.status === "critical").length
  const warningCount = alerts.filter((a) => a.status === "warning").length

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-semibold text-foreground tracking-tight">
            Alerts
          </h2>
          <p className="text-sm text-muted-foreground">
            Monitor and manage security alerts
          </p>
        </div>
        <div className="flex items-center gap-2">
          {criticalCount > 0 && (
            <Badge className="bg-destructive/15 text-destructive border-destructive/20 hover:bg-destructive/15">
              <AlertTriangle className="w-3 h-3 mr-1" />
              {criticalCount} Critical
            </Badge>
          )}
          {warningCount > 0 && (
            <Badge className="bg-warning/15 text-warning border-warning/20 hover:bg-warning/15">
              <Bell className="w-3 h-3 mr-1" />
              {warningCount} Warning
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
              <Input
                placeholder="Search alerts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-secondary border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground shrink-0" />
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[140px] bg-secondary border-border text-foreground">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="acknowledged">Acknowledged</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-[130px] bg-secondary border-border text-foreground">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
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
          <CardTitle className="text-sm font-medium text-card-foreground">
            All Alerts ({filteredAlerts.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 pt-4">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">Time</TableHead>
                  <TableHead className="text-muted-foreground">Type</TableHead>
                  <TableHead className="text-muted-foreground hidden md:table-cell">
                    Location
                  </TableHead>
                  <TableHead className="text-muted-foreground">
                    Confidence
                  </TableHead>
                  <TableHead className="text-muted-foreground">Status</TableHead>
                  <TableHead className="text-muted-foreground text-right">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAlerts.map((alert) => (
                  <TableRow
                    key={alert.id}
                    className={`border-border ${
                      alert.status === "critical"
                        ? "bg-destructive/5 hover:bg-destructive/10"
                        : "hover:bg-secondary/50"
                    }`}
                  >
                    <TableCell className="text-sm font-mono text-card-foreground">
                      {alert.time.split(" ")[1]}
                    </TableCell>
                    <TableCell className="text-sm font-medium text-card-foreground">
                      {alert.type}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground hidden md:table-cell">
                      {alert.location}
                    </TableCell>
                    <TableCell className="text-sm font-mono text-card-foreground">
                      {alert.confidence}%
                    </TableCell>
                    <TableCell>{getStatusBadge(alert.status)}</TableCell>
                    <TableCell className="text-right">
                      {(alert.status === "critical" ||
                        alert.status === "warning") && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => acknowledgeAlert(alert.id)}
                          className="text-primary hover:text-primary hover:bg-primary/10"
                        >
                          <Check className="w-3.5 h-3.5 mr-1" />
                          Acknowledge
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
