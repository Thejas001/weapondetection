"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const activities = [
  {
    id: 1,
    type: "Gun",
    location: "Camera 3 - Main Entrance",
    time: "2 min ago",
    confidence: 94.2,
    status: "critical",
  },
  {
    id: 2,
    type: "Knife",
    location: "Camera 7 - Parking Lot",
    time: "15 min ago",
    confidence: 87.5,
    status: "warning",
  },
  {
    id: 3,
    type: "Gun",
    location: "Camera 1 - Lobby",
    time: "1 hour ago",
    confidence: 91.8,
    status: "acknowledged",
  },
  {
    id: 4,
    type: "Knife",
    location: "Camera 5 - Corridor B",
    time: "3 hours ago",
    confidence: 78.3,
    status: "acknowledged",
  },
  {
    id: 5,
    type: "Gun",
    location: "Camera 2 - Side Gate",
    time: "5 hours ago",
    confidence: 96.1,
    status: "resolved",
  },
]

function getStatusBadge(status: string) {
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
    default:
      return null
  }
}

export function ActivityFeed() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-card-foreground">
          Recent Activity
        </CardTitle>
        <p className="text-xs text-muted-foreground">Latest detection events</p>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex flex-col gap-3">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 border border-border"
            >
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-card-foreground">
                    {activity.type} Detected
                  </span>
                  {getStatusBadge(activity.status)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {activity.location}
                </p>
              </div>
              <div className="flex flex-col items-end gap-0.5">
                <span className="text-xs font-mono text-muted-foreground">
                  {activity.confidence}%
                </span>
                <span className="text-xs text-muted-foreground">
                  {activity.time}
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
