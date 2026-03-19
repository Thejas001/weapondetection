'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { BarChart3, AlertTriangle, Camera, FileText, Zap, Server, Wifi, CheckCircle2 } from 'lucide-react'

const actionCards = [
  {
    title: 'View Alerts',
    description: '3 unresolved',
    icon: AlertTriangle,
    color: 'bg-red-500/20 text-red-400 border border-red-500/30',
    href: '/police/alerts',
  },
]

const recentActivity = [
  {
    type: 'Gun Detected',
    severity: 'Critical',
    location: 'Camera 2 - Main Entrance',
    confidence: 94.25,
    time: '2 min ago',
    severityColor: 'bg-red-500/20 text-red-400 border-l-4 border-red-500',
    adminId: 'ADM-2847',
    userId: 'USR-5634',
  },
  {
    type: 'Knife Detected',
    severity: 'Warning',
    location: 'Camera 7 - Parking Lot',
    confidence: 87.55,
    time: '10 min ago',
    severityColor: 'bg-yellow-500/20 text-yellow-400 border-l-4 border-yellow-500',
    adminId: 'ADM-1923',
    userId: 'USR-7821',
  },
  {
    type: 'Gun Detected',
    severity: 'Acknowledged',
    location: 'Camera 1 - Lobby',
    confidence: 91.25,
    time: '1 hour ago',
    severityColor: 'bg-blue-500/20 text-blue-400 border-l-4 border-blue-500',
    adminId: 'ADM-3156',
    userId: 'USR-4298',
  },
  {
    type: 'Knife Detected',
    severity: 'Acknowledged',
    location: 'Camera 2 - Corridor B',
    confidence: 78.35,
    time: '3 hours ago',
    severityColor: 'bg-blue-500/20 text-blue-400 border-l-4 border-blue-500',
    adminId: 'ADM-2847',
    userId: 'USR-6745',
  },
  {
    type: 'Gun Detected',
    severity: 'Resolved',
    location: 'Camera 2 - Side Gate',
    confidence: 88.15,
    time: '5 hours ago',
    severityColor: 'bg-green-500/20 text-green-400 border-l-4 border-green-500',
    adminId: 'ADM-4521',
    userId: 'USR-3012',
  },
]

const systemStatus = [
  {
    name: 'Camera Network',
    status: 'Online',
    details: '5 of 10 Cameras Online',
    icon: Camera,
    statusColor: 'text-green-400',
  },
  {
    name: 'AI Processing Server',
    status: 'Online',
    details: 'GPU Utilization: 45%',
    icon: Zap,
    statusColor: 'text-green-400',
  },
  {
    name: 'Detection Engine',
    status: 'Online',
    details: '0.63 avg accuracy',
    icon: BarChart3,
    statusColor: 'text-green-400',
  },
  {
    name: 'Network Status',
    status: 'Degraded',
    details: 'Latency: 250ms elevated',
    icon: Wifi,
    statusColor: 'text-yellow-400',
  },
]

export default function DashboardPage() {
  const [selectedSeverity, setSelectedSeverity] = useState<string | null>(null)

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">Security monitoring overview</p>
      </div>

      {/* Action Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4 max-w-xs">
        {actionCards.map((card, idx) => {
          const Icon = card.icon
          return (
            <Link key={idx} href={card.href}>
              <Card className={`${card.color} bg-card/40 hover:bg-card/60 transition-all cursor-pointer h-full`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">{card.title}</h3>
                  <p className="text-sm text-muted-foreground">{card.description}</p>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <Card className="lg:col-span-2 border-border bg-card/40 backdrop-blur">
          <CardHeader className="border-b border-border pb-4">
            <CardTitle className="text-lg">Recent Activity</CardTitle>
            <CardDescription>Latest detection events</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border/50">
              {recentActivity.map((activity, idx) => (
                <div 
                  key={idx} 
                  className={`p-4 flex flex-col hover:bg-secondary/20 transition-colors ${activity.severityColor}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-foreground">{activity.type}</span>
                      <Badge 
                        variant="secondary" 
                        className="text-xs bg-secondary/40 hover:bg-secondary/60"
                      >
                        {activity.severity}
                      </Badge>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-foreground">{activity.confidence.toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{activity.location}</p>
                  <div className="flex gap-4 text-xs">
                    <div>
                      <span className="text-muted-foreground">Reported by Admin: </span>
                      <span className="font-mono text-foreground">{activity.adminId}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">User: </span>
                      <span className="font-mono text-foreground">{activity.userId}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* System Status */}
        <Card className="border-border bg-card/40 backdrop-blur">
          <CardHeader className="border-b border-border pb-4">
            <CardTitle className="text-lg">System Status</CardTitle>
            <CardDescription>System health check</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border/50">
              {systemStatus.map((system, idx) => {
                const Icon = system.icon
                return (
                  <div key={idx} className="p-4 flex items-start gap-3 hover:bg-secondary/20 transition-colors">
                    <Icon className={`w-5 h-5 mt-0.5 ${system.statusColor} flex-shrink-0`} />
                    <div className="flex-1">
                      <p className="font-semibold text-foreground text-sm">{system.name}</p>
                      <p className="text-xs text-muted-foreground">{system.details}</p>
                    </div>
                    <Badge 
                      variant={system.status === 'Online' ? 'default' : 'secondary'}
                      className="ml-auto text-xs"
                    >
                      {system.status}
                    </Badge>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
