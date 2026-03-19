'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AlertTriangle, Filter } from 'lucide-react'

const alerts = [
  {
    id: 1,
    type: 'Gun',
    location: 'Main Street - Store A',
    camera: 'Camera 1',
    confidence: 98.5,
    time: '2 min ago',
    threat: 'High',
    status: 'Pending',
    timestamp: new Date(Date.now() - 2 * 60000),
    adminId: 'ADM-2847',
    userId: 'USR-5634',
  },
  {
    id: 2,
    type: 'Knife',
    location: 'Downtown - Avenue B',
    camera: 'Camera 3',
    confidence: 87.2,
    time: '15 min ago',
    threat: 'High',
    status: 'Acknowledged',
    timestamp: new Date(Date.now() - 15 * 60000),
    adminId: 'ADM-1923',
    userId: 'USR-7821',
  },
  {
    id: 3,
    type: 'Gun',
    location: 'Park Area - North Gate',
    camera: 'Camera 5',
    confidence: 92.1,
    time: '1 hour ago',
    threat: 'Medium',
    status: 'Action Taken',
    timestamp: new Date(Date.now() - 60 * 60000),
    adminId: 'ADM-3156',
    userId: 'USR-4298',
  },
  {
    id: 4,
    type: 'Knife',
    location: 'Shopping Center - Entrance',
    camera: 'Camera 2',
    confidence: 85.3,
    time: '2 hours ago',
    threat: 'Medium',
    status: 'Acknowledged',
    timestamp: new Date(Date.now() - 2 * 60 * 60000),
    adminId: 'ADM-2847',
    userId: 'USR-6745',
  },
  {
    id: 5,
    type: 'Gun',
    location: 'Parking Lot - Zone C',
    camera: 'Camera 4',
    confidence: 79.8,
    time: '3 hours ago',
    threat: 'Low',
    status: 'Action Taken',
    timestamp: new Date(Date.now() - 3 * 60 * 60000),
    adminId: 'ADM-4521',
    userId: 'USR-3012',
  },
  {
    id: 6,
    type: 'Knife',
    location: 'Street Corner - Alley',
    camera: 'Camera 6',
    confidence: 88.5,
    time: '4 hours ago',
    threat: 'High',
    status: 'Pending',
    timestamp: new Date(Date.now() - 4 * 60 * 60000),
    adminId: 'ADM-5634',
    userId: 'USR-1847',
  },
]

const getThreatColor = (threat: string) => {
  switch (threat) {
    case 'High':
      return 'bg-red-500/20 text-red-500 border-red-500/30'
    case 'Medium':
      return 'bg-orange-500/20 text-orange-500 border-orange-500/30'
    default:
      return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30'
  }
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Pending':
      return 'bg-red-500/20 text-red-500 border-red-500/30'
    case 'Acknowledged':
      return 'bg-blue-500/20 text-blue-500 border-blue-500/30'
    case 'Action Taken':
      return 'bg-green-500/20 text-green-500 border-green-500/30'
    default:
      return 'bg-gray-500/20 text-gray-500 border-gray-500/30'
  }
}

export default function AlertsPage() {
  const [filter, setFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  const filteredAlerts = alerts.filter((alert) => {
    const matchesFilter = filter === 'all' || alert.status === filter || alert.threat === filter
    const matchesSearch = alert.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         alert.type.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesFilter && matchesSearch
  })

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Alert Monitoring</h1>
        <p className="text-muted-foreground mt-1">View all incoming alerts from cameras</p>
      </div>

      {/* Filters */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Search</label>
            <Input
              placeholder="Search by location or weapon type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="mt-2 bg-input border-border"
            />
          </div>
          
          <div>
            <label className="text-sm font-medium mb-2 block">Status</label>
            <div className="flex flex-wrap gap-2">
              {['all', 'Pending', 'Acknowledged', 'Action Taken'].map((status) => (
                <Button
                  key={status}
                  variant={filter === status ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilter(status)}
                  className="capitalize"
                >
                  {status}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Threat Level</label>
            <div className="flex flex-wrap gap-2">
              {['High', 'Medium', 'Low'].map((threat) => (
                <Button
                  key={threat}
                  variant={filter === threat ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilter(threat)}
                >
                  {threat}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Alerts List */}
      <div className="space-y-3">
        {filteredAlerts.length > 0 ? (
          filteredAlerts.map((alert) => (
            <Card key={alert.id} className={`border-2 bg-card cursor-pointer hover:border-sidebar-primary/50 transition-colors ${
              alert.status === 'Pending' ? 'border-red-500/50' : 'border-border'
            }`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
                      <div>
                        <h3 className="font-semibold text-card-foreground">{alert.type} Detected</h3>
                        <p className="text-sm text-muted-foreground">{alert.location}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3 text-sm">
                      <div>
                        <span className="text-muted-foreground">Camera:</span>
                        <p className="font-mono text-card-foreground">{alert.camera}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Confidence:</span>
                        <p className="font-semibold text-card-foreground">{alert.confidence}%</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Time:</span>
                        <p className="text-card-foreground">{alert.time}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">ID:</span>
                        <p className="font-mono text-card-foreground">#{alert.id}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-2 gap-4 mt-4 pt-4 border-t border-border text-sm">
                      <div>
                        <span className="text-muted-foreground">Reported by Admin:</span>
                        <p className="font-mono text-card-foreground">{alert.adminId}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">User ID:</span>
                        <p className="font-mono text-card-foreground">{alert.userId}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <Badge variant="outline" className={getThreatColor(alert.threat)}>
                      {alert.threat} Risk
                    </Badge>
                    <Badge variant="outline" className={getStatusColor(alert.status)}>
                      {alert.status}
                    </Badge>
                  </div>
                </div>

                {/* Action Buttons */}
                {alert.status !== 'Action Taken' && (
                  <div className="mt-4 flex gap-2 pt-4 border-t border-border">
                    {alert.status === 'Pending' && (
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700 flex-1">
                        Acknowledge
                      </Button>
                    )}
                    <Button size="sm" className="bg-green-600 hover:bg-green-700 flex-1">
                      Mark as Action Taken
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="border-border">
            <CardContent className="p-8 text-center">
              <AlertTriangle className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-muted-foreground">No alerts found matching your filters</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-border">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Alerts</p>
            <p className="text-2xl font-bold text-card-foreground">{filteredAlerts.length}</p>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-2xl font-bold text-red-500">{filteredAlerts.filter(a => a.status === 'Pending').length}</p>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">High Threat</p>
            <p className="text-2xl font-bold text-orange-500">{filteredAlerts.filter(a => a.threat === 'High').length}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
