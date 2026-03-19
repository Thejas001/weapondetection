"use client"

import Link from "next/link"
import { ImageIcon, Video, Camera, Bell } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

const actions = [
  {
    label: "Scan Image",
    description: "Upload and analyze",
    href: "/image-detection",
    icon: ImageIcon,
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    label: "Scan Video",
    description: "Upload and process",
    href: "/video-detection",
    icon: Video,
    color: "text-chart-2",
    bgColor: "bg-chart-2/10",
  },
  {
    label: "Live Camera",
    description: "Real-time monitoring",
    href: "/live-camera",
    icon: Camera,
    color: "text-success",
    bgColor: "bg-success/10",
  },
  {
    label: "View Alerts",
    description: "3 unresolved",
    href: "/alerts",
    icon: Bell,
    color: "text-destructive",
    bgColor: "bg-destructive/10",
  },
]

export function QuickActions() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {actions.map((action) => (
        <Link key={action.href} href={action.href}>
          <Card className="bg-card border-border hover:border-primary/40 transition-colors cursor-pointer group">
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-lg ${action.bgColor} group-hover:scale-105 transition-transform`}
                >
                  <action.icon className={`w-5 h-5 ${action.color}`} />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-card-foreground">
                    {action.label}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {action.description}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  )
}
