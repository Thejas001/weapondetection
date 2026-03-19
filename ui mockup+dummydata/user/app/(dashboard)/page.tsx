import { ActivityFeed } from "@/components/dashboard/activity-feed"
import { SystemStatus } from "@/components/dashboard/system-status"
import { QuickActions } from "@/components/dashboard/quick-actions"

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground tracking-tight">
          Dashboard
        </h2>
        <p className="text-sm text-muted-foreground">
          Security monitoring overview
        </p>
      </div>

      <QuickActions />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ActivityFeed />
        <SystemStatus />
      </div>
    </div>
  )
}
