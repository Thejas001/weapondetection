"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { LogOut, User, ChevronDown, Settings, Bell } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

const pageTitles: Record<string, string> = {
  "/admin": "Admin Dashboard",
  "/admin/users": "User Management",
  "/admin/cameras": "Camera Management",
  "/admin/alerts": "Alerts Management",
  "/admin/police-alerts": "Police Alerts",
  "/admin/reports": "Reports",
  "/admin/logs": "System Logs",
  "/admin/settings": "System Settings",
  "/admin/model": "Model Management",
}

export function AdminTopHeader() {
  const pathname = usePathname()
  const title = pageTitles[pathname] || "Admin Panel"

  const handleLogout = async () => {
    await fetch(`http://${window.location.hostname}:5000/api/logout', {
      method: 'POST',
      credentials: 'include'
    })
    window.location.href = `http://${window.location.hostname}:5000'
  }

  return (
    <header className="hidden lg:flex items-center justify-between px-6 py-3 border-b border-border bg-card">
      <div className="flex items-center gap-3">
        <h1 className="text-sm font-semibold text-foreground">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <Link
          href="/admin/alerts"
          className="relative p-2 rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          aria-label="View alerts"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1 right-1 flex items-center justify-center w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-[9px] font-bold">
            5
          </span>
        </Link>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-secondary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Avatar className="w-8 h-8">
                <AvatarFallback className="bg-primary/15 text-primary text-xs font-semibold">
                  AD
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col items-start">
                <span className="text-xs font-medium text-foreground leading-tight">
                  Admin
                </span>
                <span className="text-[10px] text-muted-foreground leading-tight">
                  admin@sentinel.ai
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 bg-card border-border">
            <DropdownMenuItem asChild>
              <Link href="#" className="flex items-center gap-2 text-sm text-card-foreground cursor-pointer">
                <User className="w-4 h-4" />
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/admin/settings" className="flex items-center gap-2 text-sm text-card-foreground cursor-pointer">
                <Settings className="w-4 h-4" />
                Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-border" />
            <DropdownMenuItem asChild>
              <button onClick={handleLogout} className="flex w-full items-center gap-2 text-sm text-destructive cursor-pointer">
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
