"use client"

import { Shield, Bell, Activity, Eye } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

const stats = [
  {
    label: "Total Detections",
    value: "1,247",
    change: "+12%",
    trend: "up" as const,
    icon: Eye,
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    label: "Active Alerts",
    value: "3",
    change: "+2",
    trend: "up" as const,
    icon: Bell,
    color: "text-destructive",
    bgColor: "bg-destructive/10",
  },
  {
    label: "System Status",
    value: "Online",
    change: "99.9% uptime",
    trend: "neutral" as const,
    icon: Activity,
    color: "text-success",
    bgColor: "bg-success/10",
  },
  {
    label: "Cameras Active",
    value: "8/10",
    change: "2 offline",
    trend: "down" as const,
    icon: Shield,
    color: "text-warning",
    bgColor: "bg-warning/10",
  },
]

export function StatCards() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="bg-card border-border">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-1">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  {stat.label}
                </p>
                <p className="text-2xl font-bold text-card-foreground tracking-tight">
                  {stat.value}
                </p>
                <p
                  className={`text-xs font-medium ${
                    stat.trend === "up" && stat.label === "Active Alerts"
                      ? "text-destructive"
                      : stat.trend === "up"
                      ? "text-success"
                      : stat.trend === "down"
                      ? "text-warning"
                      : "text-muted-foreground"
                  }`}
                >
                  {stat.change}
                </p>
              </div>
              <div
                className={`flex items-center justify-center w-10 h-10 rounded-lg ${stat.bgColor}`}
              >
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
