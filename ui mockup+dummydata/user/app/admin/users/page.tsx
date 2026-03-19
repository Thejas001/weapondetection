"use client"

import { useState } from "react"
import {
  Search,
  Filter,
  UserCheck,
  UserX,
  Trash2,
  MoreVertical,
  ShieldCheck,
  Shield,
  Siren,
  UserPlus,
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

interface UserRecord {
  id: number
  name: string
  email: string
  role: "Admin" | "User" | "Police"
  status: "active" | "pending" | "disabled"
  lastLogin: string
  registeredAt: string
}

const initialUsers: UserRecord[] = [
  { id: 1, name: "Admin User", email: "admin@sentinel.ai", role: "Admin", status: "active", lastLogin: "2026-02-22 14:32", registeredAt: "2025-06-01" },
  { id: 2, name: "John Doe", email: "john@example.com", role: "User", status: "active", lastLogin: "2026-02-22 12:15", registeredAt: "2025-08-15" },
  { id: 3, name: "Sarah Connor", email: "sarah@police.gov", role: "Police", status: "active", lastLogin: "2026-02-22 10:44", registeredAt: "2025-09-20" },
  { id: 4, name: "Mike Johnson", email: "mike@company.com", role: "User", status: "pending", lastLogin: "Never", registeredAt: "2026-02-22" },
  { id: 5, name: "Emily Davis", email: "emily@security.org", role: "User", status: "active", lastLogin: "2026-02-21 18:30", registeredAt: "2025-11-01" },
  { id: 6, name: "Officer Martinez", email: "martinez@police.gov", role: "Police", status: "active", lastLogin: "2026-02-22 09:10", registeredAt: "2025-10-12" },
  { id: 7, name: "Tom Wilson", email: "tom@building.co", role: "User", status: "disabled", lastLogin: "2026-01-15 08:22", registeredAt: "2025-07-22" },
  { id: 8, name: "Lisa Chang", email: "lisa@campus.edu", role: "User", status: "pending", lastLogin: "Never", registeredAt: "2026-02-21" },
]

function getRoleBadge(role: string) {
  switch (role) {
    case "Admin":
      return <Badge className="bg-primary/15 text-primary border-primary/20 hover:bg-primary/15"><ShieldCheck className="w-3 h-3 mr-1" />Admin</Badge>
    case "Police":
      return <Badge className="bg-chart-2/15 text-chart-2 border-chart-2/20 hover:bg-chart-2/15"><Siren className="w-3 h-3 mr-1" />Police</Badge>
    default:
      return <Badge className="bg-secondary text-secondary-foreground border-border hover:bg-secondary"><Shield className="w-3 h-3 mr-1" />User</Badge>
  }
}

function getStatusBadge(status: string) {
  switch (status) {
    case "active":
      return <Badge className="bg-success/15 text-success border-success/20 hover:bg-success/15">Active</Badge>
    case "pending":
      return <Badge className="bg-warning/15 text-warning border-warning/20 hover:bg-warning/15">Pending</Badge>
    case "disabled":
      return <Badge className="bg-muted text-muted-foreground border-border hover:bg-muted">Disabled</Badge>
    default:
      return null
  }
}

export default function UsersPage() {
  const [users, setUsers] = useState<UserRecord[]>(initialUsers)
  const [search, setSearch] = useState("")
  const [filterRole, setFilterRole] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [confirmDialog, setConfirmDialog] = useState<{ open: boolean; userId: number; action: string; title: string; message: string }>({ open: false, userId: 0, action: "", title: "", message: "" })

  const filteredUsers = users.filter((u) => {
    const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
    const matchesRole = filterRole === "all" || u.role === filterRole
    const matchesStatus = filterStatus === "all" || u.status === filterStatus
    return matchesSearch && matchesRole && matchesStatus
  })

  const approveUser = (id: number) => {
    setUsers((prev) => prev.map((u) => u.id === id ? { ...u, status: "active" as const } : u))
  }

  const disableUser = (id: number) => {
    setUsers((prev) => prev.map((u) => u.id === id ? { ...u, status: "disabled" as const } : u))
  }

  const enableUser = (id: number) => {
    setUsers((prev) => prev.map((u) => u.id === id ? { ...u, status: "active" as const } : u))
  }

  const deleteUser = (id: number) => {
    setUsers((prev) => prev.filter((u) => u.id !== id))
  }

  const changeRole = (id: number, role: "Admin" | "User" | "Police") => {
    setUsers((prev) => prev.map((u) => u.id === id ? { ...u, role } : u))
  }

  const handleConfirmAction = () => {
    const { userId, action } = confirmDialog
    if (action === "delete") deleteUser(userId)
    else if (action === "disable") disableUser(userId)
    setConfirmDialog({ open: false, userId: 0, action: "", title: "", message: "" })
  }

  const pendingCount = users.filter((u) => u.status === "pending").length

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-semibold text-foreground tracking-tight">User Management</h2>
          <p className="text-sm text-muted-foreground">Manage user accounts, roles, and permissions</p>
        </div>
        {pendingCount > 0 && (
          <Badge className="bg-warning/15 text-warning border-warning/20 hover:bg-warning/15">
            <UserPlus className="w-3 h-3 mr-1" />
            {pendingCount} Pending Approval
          </Badge>
        )}
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Users</p>
            <p className="text-2xl font-bold text-card-foreground font-mono">{users.length}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Active</p>
            <p className="text-2xl font-bold text-success font-mono">{users.filter((u) => u.status === "active").length}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Pending</p>
            <p className="text-2xl font-bold text-warning font-mono">{users.filter((u) => u.status === "pending").length}</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Disabled</p>
            <p className="text-2xl font-bold text-muted-foreground font-mono">{users.filter((u) => u.status === "disabled").length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-card border-border">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-secondary border-border text-foreground placeholder:text-muted-foreground" />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground shrink-0" />
              <Select value={filterRole} onValueChange={setFilterRole}>
                <SelectTrigger className="w-[120px] bg-secondary border-border text-foreground">
                  <SelectValue placeholder="Role" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="Admin">Admin</SelectItem>
                  <SelectItem value="User">User</SelectItem>
                  <SelectItem value="Police">Police</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[130px] bg-secondary border-border text-foreground">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="disabled">Disabled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-0">
          <CardTitle className="text-sm font-medium text-card-foreground">All Users ({filteredUsers.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0 pt-4">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">User</TableHead>
                  <TableHead className="text-muted-foreground hidden md:table-cell">Email</TableHead>
                  <TableHead className="text-muted-foreground">Role</TableHead>
                  <TableHead className="text-muted-foreground">Status</TableHead>
                  <TableHead className="text-muted-foreground hidden lg:table-cell">Last Login</TableHead>
                  <TableHead className="text-muted-foreground text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id} className={`border-border ${user.status === "pending" ? "bg-warning/5 hover:bg-warning/10" : "hover:bg-secondary/50"}`}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-primary/15 text-primary text-xs font-semibold">
                            {user.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-medium text-card-foreground">{user.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground hidden md:table-cell">{user.email}</TableCell>
                    <TableCell>{getRoleBadge(user.role)}</TableCell>
                    <TableCell>{getStatusBadge(user.status)}</TableCell>
                    <TableCell className="text-sm font-mono text-muted-foreground hidden lg:table-cell">{user.lastLogin}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {user.status === "pending" && (
                          <Button size="sm" variant="ghost" onClick={() => approveUser(user.id)} className="text-success hover:text-success hover:bg-success/10">
                            <UserCheck className="w-3.5 h-3.5 mr-1" />
                            Approve
                          </Button>
                        )}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button size="sm" variant="ghost" className="text-muted-foreground hover:text-foreground">
                              <MoreVertical className="w-3.5 h-3.5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44 bg-card border-border">
                            <DropdownMenuItem className="text-sm text-card-foreground cursor-pointer" onClick={() => changeRole(user.id, "Admin")}>
                              <ShieldCheck className="w-4 h-4 mr-2" /> Set as Admin
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-sm text-card-foreground cursor-pointer" onClick={() => changeRole(user.id, "User")}>
                              <Shield className="w-4 h-4 mr-2" /> Set as User
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-sm text-card-foreground cursor-pointer" onClick={() => changeRole(user.id, "Police")}>
                              <Siren className="w-4 h-4 mr-2" /> Set as Police
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-border" />
                            {user.status === "active" ? (
                              <DropdownMenuItem className="text-sm text-warning cursor-pointer" onClick={() => setConfirmDialog({ open: true, userId: user.id, action: "disable", title: "Disable User", message: `Are you sure you want to disable ${user.name}?` })}>
                                <UserX className="w-4 h-4 mr-2" /> Disable
                              </DropdownMenuItem>
                            ) : user.status === "disabled" ? (
                              <DropdownMenuItem className="text-sm text-success cursor-pointer" onClick={() => enableUser(user.id)}>
                                <UserCheck className="w-4 h-4 mr-2" /> Enable
                              </DropdownMenuItem>
                            ) : null}
                            <DropdownMenuItem className="text-sm text-destructive cursor-pointer" onClick={() => setConfirmDialog({ open: true, userId: user.id, action: "delete", title: "Delete User", message: `Are you sure you want to permanently delete ${user.name}? This action cannot be undone.` })}>
                              <Trash2 className="w-4 h-4 mr-2" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <Dialog open={confirmDialog.open} onOpenChange={(v) => { if (!v) setConfirmDialog({ open: false, userId: 0, action: "", title: "", message: "" }) }}>
        <DialogContent className="bg-card border-border text-card-foreground max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-card-foreground">{confirmDialog.title}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">{confirmDialog.message}</p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setConfirmDialog({ open: false, userId: 0, action: "", title: "", message: "" })} className="border-border text-foreground hover:bg-secondary">Cancel</Button>
            <Button onClick={handleConfirmAction} className={confirmDialog.action === "delete" ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : "bg-warning text-warning-foreground hover:bg-warning/90"}>Confirm</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
