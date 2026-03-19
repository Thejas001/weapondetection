"use client"

import { useState } from "react"
import {
  Search,
  Filter,
  Eye,
  Calendar,
  ChevronLeft,
  ChevronRight,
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
import { Progress } from "@/components/ui/progress"
import { ReportGenerator } from "@/components/history/report-generator"

interface Detection {
  id: number
  date: string
  time: string
  type: string
  source: string
  confidence: number
  status: string
  method: string
}

const detections: Detection[] = [
  {
    id: 1,
    date: "2026-02-22",
    time: "14:32:05",
    type: "Handgun",
    source: "Camera 3 - Main Entrance",
    confidence: 94.2,
    status: "Resolved",
    method: "Live Camera",
  },
  {
    id: 2,
    date: "2026-02-22",
    time: "14:15:22",
    type: "Knife",
    source: "Camera 7 - Parking Lot",
    confidence: 87.5,
    status: "Resolved",
    method: "Live Camera",
  },
  {
    id: 3,
    date: "2026-02-22",
    time: "13:48:11",
    type: "Handgun",
    source: "Camera 1 - Lobby",
    confidence: 91.8,
    status: "Resolved",
    method: "Live Camera",
  },
  {
    id: 4,
    date: "2026-02-22",
    time: "12:30:44",
    type: "Knife",
    source: "Uploaded Image",
    confidence: 78.3,
    status: "Reviewed",
    method: "Image Upload",
  },
  {
    id: 5,
    date: "2026-02-22",
    time: "11:05:33",
    type: "Handgun",
    source: "Camera 2 - Side Gate",
    confidence: 96.1,
    status: "Resolved",
    method: "Live Camera",
  },
  {
    id: 6,
    date: "2026-02-21",
    time: "23:45:02",
    type: "Rifle",
    source: "Camera 4 - Back Entrance",
    confidence: 89.4,
    status: "Resolved",
    method: "Live Camera",
  },
  {
    id: 7,
    date: "2026-02-21",
    time: "20:11:55",
    type: "Knife",
    source: "Uploaded Video",
    confidence: 72.1,
    status: "Reviewed",
    method: "Video Upload",
  },
  {
    id: 8,
    date: "2026-02-21",
    time: "18:30:42",
    type: "Handgun",
    source: "Camera 8 - Loading Dock",
    confidence: 95.7,
    status: "Resolved",
    method: "Live Camera",
  },
  {
    id: 9,
    date: "2026-02-20",
    time: "16:20:18",
    type: "Knife",
    source: "Camera 6 - Stairwell",
    confidence: 81.3,
    status: "Resolved",
    method: "Live Camera",
  },
  {
    id: 10,
    date: "2026-02-20",
    time: "14:05:09",
    type: "Handgun",
    source: "Uploaded Image",
    confidence: 93.6,
    status: "Reviewed",
    method: "Image Upload",
  },
]

export default function HistoryPage() {
  const [search, setSearch] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [filterMethod, setFilterMethod] = useState("all")
  const [selectedDetection, setSelectedDetection] = useState<Detection | null>(
    null
  )
  const [page, setPage] = useState(1)
  const perPage = 8

  const filteredDetections = detections.filter((d) => {
    const matchesSearch =
      d.source.toLowerCase().includes(search.toLowerCase()) ||
      d.type.toLowerCase().includes(search.toLowerCase())
    const matchesType = filterType === "all" || d.type === filterType
    const matchesMethod = filterMethod === "all" || d.method === filterMethod
    return matchesSearch && matchesType && matchesMethod
  })

  const totalPages = Math.ceil(filteredDetections.length / perPage)
  const paginatedDetections = filteredDetections.slice(
    (page - 1) * perPage,
    page * perPage
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-foreground tracking-tight">
            Detection History
          </h2>
          <p className="text-sm text-muted-foreground">
            Browse all past detection records
          </p>
        </div>
        <ReportGenerator detections={detections} />
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Records</p>
            <p className="text-2xl font-bold text-card-foreground font-mono">
              {detections.length}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Guns Detected</p>
            <p className="text-2xl font-bold text-card-foreground font-mono">
              {detections.filter((d) => d.type === "Handgun" || d.type === "Rifle").length}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Knives Detected</p>
            <p className="text-2xl font-bold text-card-foreground font-mono">
              {detections.filter((d) => d.type === "Knife").length}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Avg Confidence</p>
            <p className="text-2xl font-bold text-card-foreground font-mono">
              {(
                detections.reduce((sum, d) => sum + d.confidence, 0) /
                detections.length
              ).toFixed(1)}
              %
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-card border-border">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search history..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                className="pl-9 bg-secondary border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground shrink-0" />
              <Select
                value={filterType}
                onValueChange={(v) => {
                  setFilterType(v)
                  setPage(1)
                }}
              >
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
              <Select
                value={filterMethod}
                onValueChange={(v) => {
                  setFilterMethod(v)
                  setPage(1)
                }}
              >
                <SelectTrigger className="w-[140px] bg-secondary border-border text-foreground">
                  <SelectValue placeholder="Method" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="all">All Methods</SelectItem>
                  <SelectItem value="Live Camera">Live Camera</SelectItem>
                  <SelectItem value="Image Upload">Image Upload</SelectItem>
                  <SelectItem value="Video Upload">Video Upload</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-0">
          <CardTitle className="text-sm font-medium text-card-foreground">
            Detection Records
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 pt-4">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      Date
                    </div>
                  </TableHead>
                  <TableHead className="text-muted-foreground">Time</TableHead>
                  <TableHead className="text-muted-foreground">Type</TableHead>
                  <TableHead className="text-muted-foreground hidden md:table-cell">
                    Source
                  </TableHead>
                  <TableHead className="text-muted-foreground hidden sm:table-cell">
                    Method
                  </TableHead>
                  <TableHead className="text-muted-foreground">
                    Confidence
                  </TableHead>
                  <TableHead className="text-muted-foreground text-right">
                    Details
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedDetections.map((d) => (
                  <TableRow
                    key={d.id}
                    className="border-border hover:bg-secondary/50"
                  >
                    <TableCell className="text-sm text-card-foreground">
                      {d.date}
                    </TableCell>
                    <TableCell className="text-sm font-mono text-card-foreground">
                      {d.time}
                    </TableCell>
                    <TableCell className="text-sm font-medium text-card-foreground">
                      {d.type}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground hidden md:table-cell">
                      {d.source}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge className="bg-secondary text-secondary-foreground border-border hover:bg-secondary">
                        {d.method}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm font-mono text-card-foreground">
                      {d.confidence}%
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setSelectedDetection(d)}
                        className="text-primary hover:text-primary hover:bg-primary/10"
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between p-4 border-t border-border">
            <span className="text-xs text-muted-foreground">
              Showing {(page - 1) * perPage + 1} to{" "}
              {Math.min(page * perPage, filteredDetections.length)} of{" "}
              {filteredDetections.length}
            </span>
            <div className="flex items-center gap-1">
              <Button
                size="sm"
                variant="ghost"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="text-muted-foreground hover:text-foreground"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              {Array.from({ length: totalPages }, (_, i) => (
                <Button
                  key={i + 1}
                  size="sm"
                  variant={page === i + 1 ? "default" : "ghost"}
                  onClick={() => setPage(i + 1)}
                  className={
                    page === i + 1
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }
                >
                  {i + 1}
                </Button>
              ))}
              <Button
                size="sm"
                variant="ghost"
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
                className="text-muted-foreground hover:text-foreground"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog
        open={!!selectedDetection}
        onOpenChange={() => setSelectedDetection(null)}
      >
        <DialogContent className="bg-card border-border text-card-foreground max-w-md">
          <DialogHeader>
            <DialogTitle className="text-card-foreground">
              Detection Details
            </DialogTitle>
          </DialogHeader>
          {selectedDetection && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 border border-border">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-destructive/15">
                  <Eye className="w-5 h-5 text-destructive" />
                </div>
                <div>
                  <p className="text-sm font-medium">
                    {selectedDetection.type} Detected
                  </p>
                  <p className="text-xs text-muted-foreground">
                    ID: #{selectedDetection.id}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1 p-3 rounded-lg bg-secondary/50 border border-border">
                  <span className="text-xs text-muted-foreground">Date</span>
                  <span className="text-sm font-medium">
                    {selectedDetection.date}
                  </span>
                </div>
                <div className="flex flex-col gap-1 p-3 rounded-lg bg-secondary/50 border border-border">
                  <span className="text-xs text-muted-foreground">Time</span>
                  <span className="text-sm font-medium font-mono">
                    {selectedDetection.time}
                  </span>
                </div>
                <div className="flex flex-col gap-1 p-3 rounded-lg bg-secondary/50 border border-border">
                  <span className="text-xs text-muted-foreground">Method</span>
                  <span className="text-sm font-medium">
                    {selectedDetection.method}
                  </span>
                </div>
                <div className="flex flex-col gap-1 p-3 rounded-lg bg-secondary/50 border border-border">
                  <span className="text-xs text-muted-foreground">Status</span>
                  <span className="text-sm font-medium">
                    {selectedDetection.status}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2 p-3 rounded-lg bg-secondary/50 border border-border">
                <span className="text-xs text-muted-foreground">Source</span>
                <span className="text-sm font-medium">
                  {selectedDetection.source}
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Confidence</span>
                  <span className="font-mono font-bold">
                    {selectedDetection.confidence}%
                  </span>
                </div>
                <Progress
                  value={selectedDetection.confidence}
                  className="h-2"
                />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
