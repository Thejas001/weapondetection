"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Camera, Server, Cpu, Wifi } from "lucide-react"

const systems = [
  {
    name: "Camera Network",
    status: "online",
    detail: "8 of 10 cameras active",
    icon: Camera,
  },
  {
    name: "AI Processing Server",
    status: "online",
    detail: "GPU utilization: 42%",
    icon: Server,
  },
  {
    name: "Detection Engine",
    status: "online",
    detail: "YOLOv8 model loaded",
    icon: Cpu,
  },
  {
    name: "Network Status",
    status: "degraded",
    detail: "Latency: 120ms (elevated)",
    icon: Wifi,
  },
]

function getStatusColor(status: string) {
  switch (status) {
    case "online":
      return "bg-success"
    case "degraded":
      return "bg-warning"
    case "offline":
      return "bg-destructive"
    default:
      return "bg-muted-foreground"
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case "online":
      return "text-success"
    case "degraded":
      return "text-warning"
    case "offline":
      return "text-destructive"
    default:
      return "text-muted-foreground"
  }
}

export function SystemStatus() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-card-foreground">
          System Status
        </CardTitle>
        <p className="text-xs text-muted-foreground">Infrastructure health</p>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex flex-col gap-3">
          {systems.map((system) => (
            <div
              key={system.name}
              className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 border border-border"
            >
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-secondary">
                  <system.icon className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-card-foreground">
                    {system.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {system.detail}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className={`w-2 h-2 rounded-full ${getStatusColor(system.status)}`}
                />
                <span
                  className={`text-xs font-medium capitalize ${getStatusLabel(system.status)}`}
                >
                  {system.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
