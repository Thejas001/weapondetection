"use client"

import { useState } from "react"
import {
  Search,
  Plus,
  Camera,
  CameraOff,
  Trash2,
  MoreVertical,
  MapPin,
  Power,
  PowerOff,
  Pencil,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"

interface CameraRecord {
  id: string
  label: string
  location: string
  status: "online" | "offline" | "disabled"
  resolution: string
  addedAt: string
  lastActive: string
}

const initialCameras: CameraRecord[] = [
  { id: "CAM-001", label: "CAM 1", location: "Main Entrance", status: "online", resolution: "1080p", addedAt: "2025-06-01", lastActive: "2026-02-22 14:32" },
  { id: "CAM-002", label: "CAM 2", location: "Lobby Area", status: "online", resolution: "1080p", addedAt: "2025-06-01", lastActive: "2026-02-22 14:30" },
  { id: "CAM-003", label: "CAM 3", location: "Parking Lot A", status: "online", resolution: "4K", addedAt: "2025-07-15", lastActive: "2026-02-22 14:32" },
  { id: "CAM-004", label: "CAM 4", location: "Corridor B", status: "offline", resolution: "1080p", addedAt: "2025-08-01", lastActive: "2026-02-20 09:15" },
  { id: "CAM-005", label: "CAM 5", location: "Side Gate", status: "online", resolution: "720p", addedAt: "2025-09-10", lastActive: "2026-02-22 14:28" },
  { id: "CAM-006", label: "CAM 6", location: "Rear Exit", status: "online", resolution: "1080p", addedAt: "2025-09-10", lastActive: "2026-02-22 14:31" },
  { id: "CAM-007", label: "CAM 7", location: "Parking Lot B", status: "online", resolution: "4K", addedAt: "2025-10-20", lastActive: "2026-02-22 14:32" },
  { id: "CAM-008", label: "CAM 8", location: "Loading Dock", status: "disabled", resolution: "1080p", addedAt: "2025-11-05", lastActive: "2026-01-15 08:00" },
  { id: "CAM-009", label: "CAM 9", location: "Stairwell A", status: "online", resolution: "720p", addedAt: "2025-12-01", lastActive: "2026-02-22 14:29" },
  { id: "CAM-010", label: "CAM 10", location: "Server Room", status: "online", resolution: "1080p", addedAt: "2026-01-15", lastActive: "2026-02-22 14:32" },
]

function getStatusBadge(status: string) {
  switch (status) {
    case "online":
      return <Badge className="bg-success/15 text-success border-success/20 hover:bg-success/15">Online</Badge>
    case "offline":
      return <Badge className="bg-destructive/15 text-destructive border-destructive/20 hover:bg-destructive/15">Offline</Badge>
    case "disabled":
      return <Badge className="bg-muted text-muted-foreground border-border hover:bg-muted">Disabled</Badge>
    default:
      return null
  }
}

export default function CamerasPage() {
  const [cameras, setCameras] = useState<CameraRecord[]>(initialCameras)
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [addDialog, setAddDialog] = useState(false)
  const [editDialog, setEditDialog] = useState<CameraRecord | null>(null)
  const [deleteDialog, setDeleteDialog] = useState<CameraRecord | null>(null)
  const [newCamera, setNewCamera] = useState({ label: "", location: "", resolution: "1080p" })
  const [editForm, setEditForm] = useState({ label: "", location: "", resolution: "" })

  const filteredCameras = cameras.filter((c) => {
    const matchesSearch = c.label.toLowerCase().includes(search.toLowerCase()) || c.location.toLowerCase().includes(search.toLowerCase()) || c.id.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = filterStatus === "all" || c.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const addCamera = () => {
    if (!newCamera.label || !newCamera.location) return
    const nextNum = cameras.length + 1
    const newId = `CAM-${String(nextNum).padStart(3, "0")}`
    setCameras((prev) => [...prev, {
      id: newId,
      label: newCamera.label,
      location: newCamera.location,
      status: "offline" as const,
      resolution: newCamera.resolution,
      addedAt: "2026-02-22",
      lastActive: "Never",
    }])
    setNewCamera({ label: "", location: "", resolution: "1080p" })
    setAddDialog(false)
  }

  const removeCamera = (id: string) => {
    setCameras((prev) => prev.filter((c) => c.id !== id))
    setDeleteDialog(null)
  }

  const toggleCamera = (id: string) => {
    setCameras((prev) => prev.map((c) => {
      if (c.id !== id) return c
      if (c.status === "disabled") return { ...c, status: "offline" as const }
      return { ...c, status: "disabled" as const }
    }))
  }

  const openEdit = (cam: CameraRecord) => {
    setEditForm({ label: cam.label, location: cam.location, resolution: cam.resolution })
    setEditDialog(cam)
  }

  const saveEdit = () => {
    if (!editDialog) return
    setCameras((prev) => prev.map((c) =>
      c.id === editDialog.id ? { ...c, label: editForm.label, location: editForm.location, resolution: editForm.resolution } : c
    ))
    setEditDialog(null)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-semibold text-foreground tracking-tight">Camera Management</h2>
          <p className="text-sm text-muted-foreground">Add, configure, and monitor security cameras</p>
        </div>
        <Button onClick={() => setAddDialog(true)} className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
          <Plus className="w-4 h-4" />
          Add Camera
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Cameras</p>
            <p className="text-2xl font-bold text-card-foreground font-mono">{cameras.length}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Online</p>
            <p className="text-2xl font-bold text-success font-mono">{cameras.filter((c) => c.status === "online").length}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Offline</p>
            <p className="text-2xl font-bold text-destructive font-mono">{cameras.filter((c) => c.status === "offline").length}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Disabled</p>
            <p className="text-2xl font-bold text-muted-foreground font-mono">{cameras.filter((c) => c.status === "disabled").length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-card border-border">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search cameras..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-secondary border-border text-foreground placeholder:text-muted-foreground" />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[130px] bg-secondary border-border text-foreground">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="online">Online</SelectItem>
                <SelectItem value="offline">Offline</SelectItem>
                <SelectItem value="disabled">Disabled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Camera Table */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-0">
          <CardTitle className="text-sm font-medium text-card-foreground">All Cameras ({filteredCameras.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0 pt-4">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">Camera ID</TableHead>
                  <TableHead className="text-muted-foreground">Label</TableHead>
                  <TableHead className="text-muted-foreground hidden md:table-cell">
                    <div className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />Location</div>
                  </TableHead>
                  <TableHead className="text-muted-foreground">Status</TableHead>
                  <TableHead className="text-muted-foreground hidden lg:table-cell">Resolution</TableHead>
                  <TableHead className="text-muted-foreground hidden lg:table-cell">Last Active</TableHead>
                  <TableHead className="text-muted-foreground text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCameras.map((cam) => (
                  <TableRow key={cam.id} className="border-border hover:bg-secondary/50">
                    <TableCell className="text-sm font-mono font-medium text-card-foreground">{cam.id}</TableCell>
                    <TableCell className="text-sm text-card-foreground">{cam.label}</TableCell>
                    <TableCell className="text-sm text-muted-foreground hidden md:table-cell">{cam.location}</TableCell>
                    <TableCell>{getStatusBadge(cam.status)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground hidden lg:table-cell">{cam.resolution}</TableCell>
                    <TableCell className="text-sm font-mono text-muted-foreground hidden lg:table-cell">{cam.lastActive}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button size="sm" variant="ghost" className="text-muted-foreground hover:text-foreground">
                            <MoreVertical className="w-3.5 h-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40 bg-card border-border">
                          <DropdownMenuItem className="text-sm text-card-foreground cursor-pointer" onClick={() => openEdit(cam)}>
                            <Pencil className="w-4 h-4 mr-2" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-sm cursor-pointer" onClick={() => toggleCamera(cam.id)}>
                            {cam.status === "disabled" ? (
                              <><Power className="w-4 h-4 mr-2 text-success" /><span className="text-success">Enable</span></>
                            ) : (
                              <><PowerOff className="w-4 h-4 mr-2 text-warning" /><span className="text-warning">Disable</span></>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="bg-border" />
                          <DropdownMenuItem className="text-sm text-destructive cursor-pointer" onClick={() => setDeleteDialog(cam)}>
                            <Trash2 className="w-4 h-4 mr-2" /> Remove
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add Camera Dialog */}
      <Dialog open={addDialog} onOpenChange={setAddDialog}>
        <DialogContent className="bg-card border-border text-card-foreground max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-card-foreground"><Camera className="w-5 h-5 text-primary" />Add Camera</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label className="text-sm text-foreground">Camera Label</Label>
              <Input placeholder="e.g. CAM 11" value={newCamera.label} onChange={(e) => setNewCamera({ ...newCamera, label: e.target.value })} className="bg-secondary border-border text-foreground placeholder:text-muted-foreground" />
            </div>
            <div className="flex flex-col gap-2">
              <Label className="text-sm text-foreground">Location</Label>
              <Input placeholder="e.g. East Wing Hallway" value={newCamera.location} onChange={(e) => setNewCamera({ ...newCamera, location: e.target.value })} className="bg-secondary border-border text-foreground placeholder:text-muted-foreground" />
            </div>
            <div className="flex flex-col gap-2">
              <Label className="text-sm text-foreground">Resolution</Label>
              <Select value={newCamera.resolution} onValueChange={(v) => setNewCamera({ ...newCamera, resolution: v })}>
                <SelectTrigger className="bg-secondary border-border text-foreground"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="720p">720p</SelectItem>
                  <SelectItem value="1080p">1080p</SelectItem>
                  <SelectItem value="4K">4K</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setAddDialog(false)} className="border-border text-foreground hover:bg-secondary">Cancel</Button>
            <Button onClick={addCamera} disabled={!newCamera.label || !newCamera.location} className="bg-primary text-primary-foreground hover:bg-primary/90">Add Camera</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Camera Dialog */}
      <Dialog open={!!editDialog} onOpenChange={(v) => { if (!v) setEditDialog(null) }}>
        <DialogContent className="bg-card border-border text-card-foreground max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-card-foreground"><Pencil className="w-5 h-5 text-primary" />Edit Camera {editDialog?.id}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label className="text-sm text-foreground">Camera Label</Label>
              <Input value={editForm.label} onChange={(e) => setEditForm({ ...editForm, label: e.target.value })} className="bg-secondary border-border text-foreground" />
            </div>
            <div className="flex flex-col gap-2">
              <Label className="text-sm text-foreground">Location</Label>
              <Input value={editForm.location} onChange={(e) => setEditForm({ ...editForm, location: e.target.value })} className="bg-secondary border-border text-foreground" />
            </div>
            <div className="flex flex-col gap-2">
              <Label className="text-sm text-foreground">Resolution</Label>
              <Select value={editForm.resolution} onValueChange={(v) => setEditForm({ ...editForm, resolution: v })}>
                <SelectTrigger className="bg-secondary border-border text-foreground"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="720p">720p</SelectItem>
                  <SelectItem value="1080p">1080p</SelectItem>
                  <SelectItem value="4K">4K</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setEditDialog(null)} className="border-border text-foreground hover:bg-secondary">Cancel</Button>
            <Button onClick={saveEdit} className="bg-primary text-primary-foreground hover:bg-primary/90">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteDialog} onOpenChange={(v) => { if (!v) setDeleteDialog(null) }}>
        <DialogContent className="bg-card border-border text-card-foreground max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-card-foreground">Remove Camera</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">Are you sure you want to remove <span className="font-medium text-foreground">{deleteDialog?.label}</span> ({deleteDialog?.id}) from the system? This action cannot be undone.</p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteDialog(null)} className="border-border text-foreground hover:bg-secondary">Cancel</Button>
            <Button onClick={() => deleteDialog && removeCamera(deleteDialog.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Remove</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
