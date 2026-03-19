'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Camera, Circle } from 'lucide-react'

const cameras = [
  {
    id: 1,
    name: 'Main Street Entrance',
    location: 'Downtown',
    status: 'Online',
    resolution: '1920x1080',
    fps: 30,
    lastAlert: '2 min ago',
  },
  {
    id: 2,
    name: 'Shopping Center',
    location: 'Main Plaza',
    status: 'Online',
    resolution: '1920x1080',
    fps: 30,
    lastAlert: '15 min ago',
  },
  {
    id: 3,
    name: 'Downtown - Avenue B',
    location: 'Avenue B',
    status: 'Online',
    resolution: '1920x1080',
    fps: 30,
    lastAlert: '5 min ago',
  },
  {
    id: 4,
    name: 'Park Area North',
    location: 'Park North Gate',
    status: 'Online',
    resolution: '1920x1080',
    fps: 30,
    lastAlert: '1 hour ago',
  },
  {
    id: 5,
    name: 'Parking Lot Zone C',
    location: 'Parking Lot',
    status: 'Online',
    resolution: '1920x1080',
    fps: 30,
    lastAlert: '3 hours ago',
  },
  {
    id: 6,
    name: 'Street Corner Alley',
    location: 'Alley A',
    status: 'Offline',
    resolution: '1920x1080',
    fps: 0,
    lastAlert: 'N/A',
  },
]

export default function LiveMonitoringPage() {
  const [selectedCamera, setSelectedCamera] = useState(cameras[0])

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Live Monitoring</h1>
        <p className="text-muted-foreground mt-1">Real-time camera feed (read-only access)</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Feed */}
        <div className="lg:col-span-3">
          <Card className="border-border">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>{selectedCamera.name}</CardTitle>
                  <CardDescription>{selectedCamera.location}</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Circle className={`w-3 h-3 ${selectedCamera.status === 'Online' ? 'fill-green-500 text-green-500' : 'fill-red-500 text-red-500'}`} />
                  <span className={selectedCamera.status === 'Online' ? 'text-green-500' : 'text-red-500'}>
                    {selectedCamera.status}
                  </span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Mock Live Feed */}
                <div className="bg-black rounded-lg overflow-hidden aspect-video flex items-center justify-center border-2 border-border">
                  <div className="text-center">
                    <Camera className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                    <p className="text-muted-foreground">Live Feed - Camera {selectedCamera.id}</p>
                    <p className="text-xs text-muted-foreground mt-2">{selectedCamera.resolution} @ {selectedCamera.fps}fps</p>
                  </div>
                </div>

                {/* Camera Details */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg border border-border bg-sidebar-accent/20">
                    <p className="text-xs text-muted-foreground">Resolution</p>
                    <p className="font-semibold text-card-foreground">{selectedCamera.resolution}</p>
                  </div>
                  <div className="p-3 rounded-lg border border-border bg-sidebar-accent/20">
                    <p className="text-xs text-muted-foreground">Frame Rate</p>
                    <p className="font-semibold text-card-foreground">{selectedCamera.fps} FPS</p>
                  </div>
                  <div className="p-3 rounded-lg border border-border bg-sidebar-accent/20">
                    <p className="text-xs text-muted-foreground">Last Alert</p>
                    <p className="font-semibold text-card-foreground">{selectedCamera.lastAlert}</p>
                  </div>
                  <div className="p-3 rounded-lg border border-border bg-sidebar-accent/20">
                    <p className="text-xs text-muted-foreground">Status</p>
                    <Badge variant="outline" className={selectedCamera.status === 'Online' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}>
                      {selectedCamera.status}
                    </Badge>
                  </div>
                </div>

                {/* Info Box */}
                <div className="p-4 rounded-lg border border-blue-900/50 bg-blue-950/30">
                  <p className="text-xs text-blue-300">
                    ℹ️ Live camera feeds are displayed in read-only mode. No controls available for police users.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Camera List */}
        <div className="lg:col-span-1">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg">Available Cameras</CardTitle>
              <CardDescription>{cameras.length} cameras</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {cameras.map((camera) => (
                  <button
                    key={camera.id}
                    onClick={() => setSelectedCamera(camera)}
                    className={`w-full p-3 rounded-lg border-2 text-left transition-colors ${
                      selectedCamera.id === camera.id
                        ? 'border-sidebar-primary bg-sidebar-accent/30'
                        : 'border-border hover:border-sidebar-primary/50'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-1">
                      <span className="font-medium text-sm text-card-foreground">Camera {camera.id}</span>
                      <Circle className={`w-2 h-2 ${camera.status === 'Online' ? 'fill-green-500 text-green-500' : 'fill-red-500 text-red-500'}`} />
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{camera.name}</p>
                    <p className="text-xs text-muted-foreground">{camera.location}</p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Camera Grid View */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle>All Cameras Overview</CardTitle>
          <CardDescription>Grid view of all connected cameras</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cameras.map((camera) => (
              <div
                key={camera.id}
                className="border border-border rounded-lg overflow-hidden hover:border-sidebar-primary/50 transition-colors cursor-pointer"
                onClick={() => setSelectedCamera(camera)}
              >
                <div className="aspect-video bg-black flex items-center justify-center border-b border-border relative group">
                  <Camera className="w-8 h-8 text-muted-foreground opacity-50" />
                  <div className={`absolute top-2 right-2 w-2 h-2 rounded-full ${
                    camera.status === 'Online' ? 'bg-green-500' : 'bg-red-500'
                  }`} />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button size="sm" variant="outline" className="text-white border-white">
                      View
                    </Button>
                  </div>
                </div>
                <div className="p-3">
                  <h3 className="font-semibold text-sm text-card-foreground">Camera {camera.id}</h3>
                  <p className="text-xs text-muted-foreground mb-2">{camera.name}</p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{camera.location}</span>
                    <Badge
                      variant="outline"
                      className={camera.status === 'Online' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}
                    >
                      {camera.status}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
