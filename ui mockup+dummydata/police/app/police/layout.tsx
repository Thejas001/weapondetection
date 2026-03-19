'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BarChart3, AlertTriangle, Camera, FileText, History, Menu, X, User, Shield } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

const navItems = [
  { href: '/police/dashboard', icon: BarChart3, label: 'Dashboard' },
  { href: '/police/alerts', icon: AlertTriangle, label: 'Alerts', badge: 3 },
  { href: '/police/live-monitoring', icon: Camera, label: 'Live Camera' },
  { href: '/police/reports', icon: FileText, label: 'Reports' },
  { href: '/police/history', icon: History, label: 'History' },
]

export default function PoliceLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const pathname = usePathname()

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Sidebar */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-40 w-64 bg-sidebar border-r border-sidebar-border
        transform transition-transform duration-200 ease-in-out
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="h-full flex flex-col overflow-y-auto">
          {/* Logo */}
          <div className="p-6 border-b border-sidebar-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-primary flex items-center justify-center">
                <div className="w-5 h-5 text-primary-foreground font-bold text-sm">S</div>
              </div>
              <div>
                <h1 className="font-bold text-sm text-sidebar-foreground">SentinelAI</h1>
                <p className="text-xs text-muted-foreground">Weapon Detection</p>
              </div>
            </div>
            <button
              onClick={() => setIsMobileOpen(false)}
              className="md:hidden text-sidebar-foreground hover:bg-sidebar-accent rounded p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            <p className="text-xs font-semibold text-muted-foreground px-2 mb-4 uppercase">Navigation</p>
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileOpen(false)}
                  className={`flex items-center justify-between gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <Badge variant="destructive" className="ml-auto text-xs">{item.badge}</Badge>
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-sidebar-border space-y-3">
            <div className="flex items-center gap-2 text-sidebar-foreground">
              <User className="w-4 h-4" />
              <div className="text-xs">
                <p className="font-semibold">Admin User</p>
                <p className="text-muted-foreground">Active</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="h-16 border-b border-border bg-card/50 backdrop-blur flex items-center justify-between px-6">
          <button
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            className="md:hidden text-foreground hover:bg-secondary rounded p-2"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="ml-auto flex items-center gap-4">
            <button className="p-2 hover:bg-secondary rounded-lg relative">
              <AlertTriangle className="w-5 h-5 text-foreground" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <div className="hidden sm:flex items-center gap-3 pl-4 border-l border-border">
              <div className="text-right text-sm">
                <p className="font-medium text-foreground">Admin User</p>
                <p className="text-xs text-muted-foreground">Active</p>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto bg-background">
          {children}
        </div>
      </main>
    </div>
  )
}
