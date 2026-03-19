"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"

const data = [
  { day: "Mon", guns: 4, knives: 2, other: 1 },
  { day: "Tue", guns: 3, knives: 5, other: 2 },
  { day: "Wed", guns: 7, knives: 3, other: 0 },
  { day: "Thu", guns: 2, knives: 1, other: 3 },
  { day: "Fri", guns: 6, knives: 4, other: 1 },
  { day: "Sat", guns: 8, knives: 6, other: 2 },
  { day: "Sun", guns: 3, knives: 2, other: 1 },
]

export function DetectionChart() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-card-foreground">
          Detection Statistics
        </CardTitle>
        <p className="text-xs text-muted-foreground">Weekly overview</p>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="gunGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="oklch(0.6 0.18 250)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="oklch(0.6 0.18 250)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="knifeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="oklch(0.55 0.22 25)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="oklch(0.55 0.22 25)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="oklch(0.25 0.01 260)"
                vertical={false}
              />
              <XAxis
                dataKey="day"
                stroke="oklch(0.5 0 0)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="oklch(0.5 0 0)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "oklch(0.17 0.008 260)",
                  border: "1px solid oklch(0.25 0.01 260)",
                  borderRadius: "8px",
                  color: "oklch(0.95 0 0)",
                  fontSize: "12px",
                }}
              />
              <Area
                type="monotone"
                dataKey="guns"
                stroke="oklch(0.6 0.18 250)"
                fill="url(#gunGradient)"
                strokeWidth={2}
                name="Guns"
              />
              <Area
                type="monotone"
                dataKey="knives"
                stroke="oklch(0.55 0.22 25)"
                fill="url(#knifeGradient)"
                strokeWidth={2}
                name="Knives"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
