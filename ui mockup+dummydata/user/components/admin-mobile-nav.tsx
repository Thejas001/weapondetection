"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  Camera,
  Bell,
  FileText,
  Settings,
  ScrollText,
  Brain,
  Shield,
  Menu,
  X,
  LogOut,
  User,
  Siren,
} from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Cameras", href: "/admin/cameras", icon: Camera },
  { label: "Alerts", href: "/admin/alerts", icon: Bell },
  { label: "Police Alerts", href: "/admin/police-alerts", icon: Siren },
  { label: "Reports", href: "/admin/reports", icon: FileText },
  { label: "Logs", href: "/admin/logs", icon: ScrollText },
  { label: "Settings", href: "/admin/settings", icon: Settings },
  { label: "Model Management", href: "/admin/model", icon: Brain },
]

export function AdminMobileNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const handleLogout = async () => {
    await fetch(`http://${window.location.hostname}:5000/api/logout', {
      method: 'POST',
      credentials: 'include'
    })
    window.location.href = `http://${window.location.hostname}:5000'
  }

  return (
    <div className="lg:hidden">
      <header className="flex items-center justify-between px-4 py-3 border-b border-border bg-card">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary">
            <Shield className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="text-sm font-semibold text-foreground">Admin Panel</span>
        </div>
        <button
          onClick={() => setOpen(!open)}
          className="p-2 rounded-lg text-muted-foreground hover:bg-secondary transition-colors"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>
      {open && (
        <nav className="absolute inset-x-0 top-[57px] z-50 bg-card border-b border-border shadow-lg">
          <ul className="flex flex-col p-2 gap-1">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/admin" && pathname.startsWith(item.href))
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                      isActive
                        ? "bg-secondary text-primary"
                        : "text-foreground hover:bg-secondary"
                    )}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
          <div className="border-t border-border p-2 flex flex-col gap-1">
            <div className="flex items-center gap-3 px-3 py-2">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/15">
                <User className="w-4 h-4 text-primary" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-medium text-foreground">Admin</span>
                <span className="text-[10px] text-muted-foreground">admin@sentinel.ai</span>
              </div>
            </div>
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-secondary transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              User Dashboard
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </nav>
      )}
    </div>
  )
}
