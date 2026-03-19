"use client"

import { useState, useRef } from "react"
import {
  FileText,
  Download,
  Printer,
  X,
  Calendar,
  Shield,
  AlertTriangle,
  CheckCircle2,
  BarChart3,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"

interface Detection {
  id: number
  date: string
  time: string
  type: string
  source: string
  confidence: number
  status: string
  method: string
}

interface ReportGeneratorProps {
  detections: Detection[]
}

type ReportStep = "configure" | "preview"

export function ReportGenerator({ detections }: ReportGeneratorProps) {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<ReportStep>("configure")
  const [dateRange, setDateRange] = useState("all")
  const [includeTypes, setIncludeTypes] = useState<string[]>(["Handgun", "Knife", "Rifle"])
  const [includeResolved, setIncludeResolved] = useState(true)
  const [includeReviewed, setIncludeReviewed] = useState(true)
  const [reportFormat, setReportFormat] = useState<"summary" | "detailed">("detailed")
  const reportRef = useRef<HTMLDivElement>(null)

  const toggleType = (type: string) => {
    setIncludeTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    )
  }

  const filteredDetections = detections.filter((d) => {
    const matchesType = includeTypes.includes(d.type)
    const matchesStatus =
      (includeResolved && d.status === "Resolved") ||
      (includeReviewed && d.status === "Reviewed")
    let matchesDate = true
    if (dateRange === "today") {
      matchesDate = d.date === "2026-02-22"
    } else if (dateRange === "yesterday") {
      matchesDate = d.date === "2026-02-21"
    } else if (dateRange === "week") {
      matchesDate = d.date >= "2026-02-16"
    }
    return matchesType && matchesStatus && matchesDate
  })

  const summaryStats = {
    total: filteredDetections.length,
    handguns: filteredDetections.filter((d) => d.type === "Handgun").length,
    knives: filteredDetections.filter((d) => d.type === "Knife").length,
    rifles: filteredDetections.filter((d) => d.type === "Rifle").length,
    avgConfidence:
      filteredDetections.length > 0
        ? (
            filteredDetections.reduce((s, d) => s + d.confidence, 0) /
            filteredDetections.length
          ).toFixed(1)
        : "0.0",
    resolved: filteredDetections.filter((d) => d.status === "Resolved").length,
    reviewed: filteredDetections.filter((d) => d.status === "Reviewed").length,
    liveCam: filteredDetections.filter((d) => d.method === "Live Camera").length,
    imageUpload: filteredDetections.filter((d) => d.method === "Image Upload").length,
    videoUpload: filteredDetections.filter((d) => d.method === "Video Upload").length,
    highConfidence: filteredDetections.filter((d) => d.confidence >= 90).length,
  }

  const dateLabel =
    dateRange === "today"
      ? "February 22, 2026"
      : dateRange === "yesterday"
        ? "February 21, 2026"
        : dateRange === "week"
          ? "Feb 16 - Feb 22, 2026"
          : "All Time"

  const handleDownload = () => {
    if (!reportRef.current) return
    const content = reportRef.current.innerText
    const blob = new Blob(
      [
        `SENTINELAI - DETECTION REPORT\n` +
          `Generated: ${new Date().toLocaleString()}\n` +
          `Period: ${dateLabel}\n` +
          `${"=".repeat(60)}\n\n` +
          `SUMMARY\n` +
          `${"-".repeat(40)}\n` +
          `Total Detections: ${summaryStats.total}\n` +
          `Handguns: ${summaryStats.handguns}\n` +
          `Knives: ${summaryStats.knives}\n` +
          `Rifles: ${summaryStats.rifles}\n` +
          `Average Confidence: ${summaryStats.avgConfidence}%\n` +
          `High Confidence (>=90%): ${summaryStats.highConfidence}\n` +
          `Resolved: ${summaryStats.resolved}\n` +
          `Reviewed: ${summaryStats.reviewed}\n\n` +
          `DETECTION SOURCE BREAKDOWN\n` +
          `${"-".repeat(40)}\n` +
          `Live Camera: ${summaryStats.liveCam}\n` +
          `Image Upload: ${summaryStats.imageUpload}\n` +
          `Video Upload: ${summaryStats.videoUpload}\n\n` +
          (reportFormat === "detailed"
            ? `DETAILED RECORDS\n` +
              `${"-".repeat(40)}\n` +
              filteredDetections
                .map(
                  (d) =>
                    `#${d.id} | ${d.date} ${d.time} | ${d.type} | ${d.source} | ${d.confidence}% | ${d.status} | ${d.method}`
                )
                .join("\n") +
              "\n"
            : "") +
          `\n${"=".repeat(60)}\n` +
          `End of Report`,
      ],
      { type: "text/plain" }
    )
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `sentinel-report-${new Date().toISOString().slice(0, 10)}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handlePrint = () => {
    const printWindow = window.open("", "_blank")
    if (!printWindow || !reportRef.current) return
    printWindow.document.write(`
      <html>
        <head>
          <title>SentinelAI Detection Report</title>
          <style>
            body { font-family: 'Courier New', monospace; padding: 40px; color: #111; background: #fff; }
            h1 { font-size: 20px; margin-bottom: 4px; }
            h2 { font-size: 16px; color: #333; margin-top: 24px; margin-bottom: 8px; border-bottom: 1px solid #ddd; padding-bottom: 4px; }
            .meta { font-size: 12px; color: #666; margin-bottom: 20px; }
            .stat-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 16px 0; }
            .stat-box { border: 1px solid #ddd; padding: 12px; border-radius: 4px; }
            .stat-label { font-size: 11px; color: #666; }
            .stat-value { font-size: 20px; font-weight: bold; }
            table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 12px; }
            th, td { border: 1px solid #ddd; padding: 6px 8px; text-align: left; }
            th { background: #f5f5f5; font-weight: 600; }
            .footer { margin-top: 40px; font-size: 11px; color: #999; border-top: 1px solid #ddd; padding-top: 8px; }
          </style>
        </head>
        <body>
          <h1>SentinelAI Detection Report</h1>
          <div class="meta">
            <div>Generated: ${new Date().toLocaleString()}</div>
            <div>Period: ${dateLabel}</div>
            <div>Type: ${reportFormat === "detailed" ? "Detailed Report" : "Summary Report"}</div>
          </div>
          <h2>Summary</h2>
          <div class="stat-grid">
            <div class="stat-box"><div class="stat-label">Total Detections</div><div class="stat-value">${summaryStats.total}</div></div>
            <div class="stat-box"><div class="stat-label">Avg Confidence</div><div class="stat-value">${summaryStats.avgConfidence}%</div></div>
            <div class="stat-box"><div class="stat-label">High Confidence</div><div class="stat-value">${summaryStats.highConfidence}</div></div>
          </div>
          <h2>By Weapon Type</h2>
          <div class="stat-grid">
            <div class="stat-box"><div class="stat-label">Handguns</div><div class="stat-value">${summaryStats.handguns}</div></div>
            <div class="stat-box"><div class="stat-label">Knives</div><div class="stat-value">${summaryStats.knives}</div></div>
            <div class="stat-box"><div class="stat-label">Rifles</div><div class="stat-value">${summaryStats.rifles}</div></div>
          </div>
          <h2>By Source</h2>
          <div class="stat-grid">
            <div class="stat-box"><div class="stat-label">Live Camera</div><div class="stat-value">${summaryStats.liveCam}</div></div>
            <div class="stat-box"><div class="stat-label">Image Upload</div><div class="stat-value">${summaryStats.imageUpload}</div></div>
            <div class="stat-box"><div class="stat-label">Video Upload</div><div class="stat-value">${summaryStats.videoUpload}</div></div>
          </div>
          ${
            reportFormat === "detailed"
              ? `
          <h2>Detailed Records</h2>
          <table>
            <thead>
              <tr><th>#</th><th>Date</th><th>Time</th><th>Type</th><th>Source</th><th>Confidence</th><th>Status</th><th>Method</th></tr>
            </thead>
            <tbody>
              ${filteredDetections
                .map(
                  (d) =>
                    `<tr><td>${d.id}</td><td>${d.date}</td><td>${d.time}</td><td>${d.type}</td><td>${d.source}</td><td>${d.confidence}%</td><td>${d.status}</td><td>${d.method}</td></tr>`
                )
                .join("")}
            </tbody>
          </table>`
              : ""
          }
          <div class="footer">SentinelAI Weapon Detection System &mdash; Confidential Report</div>
        </body>
      </html>
    `)
    printWindow.document.close()
    printWindow.print()
  }

  const handleReset = () => {
    setStep("configure")
    setDateRange("all")
    setIncludeTypes(["Handgun", "Knife", "Rifle"])
    setIncludeResolved(true)
    setIncludeReviewed(true)
    setReportFormat("detailed")
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v)
        if (!v) handleReset()
      }}
    >
      <DialogTrigger asChild>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
          <FileText className="w-4 h-4" />
          Generate Report
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-border text-card-foreground max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-card-foreground">
            <FileText className="w-5 h-5 text-primary" />
            {step === "configure" ? "Configure Report" : "Report Preview"}
          </DialogTitle>
        </DialogHeader>

        {step === "configure" && (
          <div className="flex flex-col gap-5">
            {/* Date Range */}
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-primary" />
                Date Range
              </Label>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="bg-secondary border-border text-foreground">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today (Feb 22, 2026)</SelectItem>
                  <SelectItem value="yesterday">Yesterday (Feb 21, 2026)</SelectItem>
                  <SelectItem value="week">Last 7 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Weapon Types */}
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-medium text-foreground flex items-center gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-primary" />
                Weapon Types
              </Label>
              <div className="flex flex-wrap gap-3">
                {["Handgun", "Knife", "Rifle"].map((type) => (
                  <label
                    key={type}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <Checkbox
                      checked={includeTypes.includes(type)}
                      onCheckedChange={() => toggleType(type)}
                      className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                    <span className="text-sm text-foreground">{type}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Status */}
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-medium text-foreground flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                Include Status
              </Label>
              <div className="flex flex-wrap gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={includeResolved}
                    onCheckedChange={(v) => setIncludeResolved(!!v)}
                    className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                  />
                  <span className="text-sm text-foreground">Resolved</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={includeReviewed}
                    onCheckedChange={(v) => setIncludeReviewed(!!v)}
                    className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                  />
                  <span className="text-sm text-foreground">Reviewed</span>
                </label>
              </div>
            </div>

            {/* Report Format */}
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-medium text-foreground flex items-center gap-2">
                <BarChart3 className="w-3.5 h-3.5 text-primary" />
                Report Type
              </Label>
              <Select
                value={reportFormat}
                onValueChange={(v) =>
                  setReportFormat(v as "summary" | "detailed")
                }
              >
                <SelectTrigger className="bg-secondary border-border text-foreground">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="detailed">Detailed (with records table)</SelectItem>
                  <SelectItem value="summary">Summary Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Separator className="bg-border" />

            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                {filteredDetections.length} record(s) match your filters
              </p>
              <Button
                onClick={() => setStep("preview")}
                disabled={filteredDetections.length === 0}
                className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
              >
                Preview Report
              </Button>
            </div>
          </div>
        )}

        {step === "preview" && (
          <div className="flex flex-col gap-4">
            {/* Action Buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setStep("configure")}
                className="border-border text-foreground hover:bg-secondary gap-1.5"
              >
                <X className="w-3.5 h-3.5" />
                Back
              </Button>
              <div className="flex-1" />
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="border-border text-foreground hover:bg-secondary gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                Print
              </Button>
              <Button
                size="sm"
                onClick={handleDownload}
                className="bg-primary text-primary-foreground hover:bg-primary/90 gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Download .txt
              </Button>
            </div>

            {/* Report Preview */}
            <div
              ref={reportRef}
              className="rounded-lg border border-border bg-secondary/30 p-5 flex flex-col gap-5 font-mono text-xs leading-relaxed"
            >
              {/* Header */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-primary" />
                  <span className="text-sm font-bold text-foreground tracking-wide">
                    SentinelAI Detection Report
                  </span>
                </div>
                <Separator className="bg-border my-1" />
                <div className="flex flex-col gap-0.5 text-muted-foreground">
                  <span>Generated: {new Date().toLocaleString()}</span>
                  <span>Period: {dateLabel}</span>
                  <span>
                    Type: {reportFormat === "detailed" ? "Detailed" : "Summary"}
                  </span>
                </div>
              </div>

              {/* Summary Section */}
              <div className="flex flex-col gap-2">
                <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">
                  Summary
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="rounded-md border border-border bg-card p-3 flex flex-col gap-1">
                    <span className="text-[10px] text-muted-foreground uppercase">
                      Total Detections
                    </span>
                    <span className="text-lg font-bold text-foreground">
                      {summaryStats.total}
                    </span>
                  </div>
                  <div className="rounded-md border border-border bg-card p-3 flex flex-col gap-1">
                    <span className="text-[10px] text-muted-foreground uppercase">
                      Avg Confidence
                    </span>
                    <span className="text-lg font-bold text-foreground">
                      {summaryStats.avgConfidence}%
                    </span>
                  </div>
                  <div className="rounded-md border border-border bg-card p-3 flex flex-col gap-1">
                    <span className="text-[10px] text-muted-foreground uppercase">
                      High Confidence
                    </span>
                    <span className="text-lg font-bold text-foreground">
                      {summaryStats.highConfidence}
                    </span>
                  </div>
                </div>
              </div>

              {/* By Weapon Type */}
              <div className="flex flex-col gap-2">
                <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">
                  By Weapon Type
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  {summaryStats.handguns > 0 && (
                    <div className="rounded-md border border-border bg-card p-3 flex flex-col gap-1">
                      <span className="text-[10px] text-muted-foreground uppercase">
                        Handguns
                      </span>
                      <span className="text-lg font-bold text-destructive">
                        {summaryStats.handguns}
                      </span>
                    </div>
                  )}
                  {summaryStats.knives > 0 && (
                    <div className="rounded-md border border-border bg-card p-3 flex flex-col gap-1">
                      <span className="text-[10px] text-muted-foreground uppercase">
                        Knives
                      </span>
                      <span className="text-lg font-bold text-warning">
                        {summaryStats.knives}
                      </span>
                    </div>
                  )}
                  {summaryStats.rifles > 0 && (
                    <div className="rounded-md border border-border bg-card p-3 flex flex-col gap-1">
                      <span className="text-[10px] text-muted-foreground uppercase">
                        Rifles
                      </span>
                      <span className="text-lg font-bold text-destructive">
                        {summaryStats.rifles}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* By Source */}
              <div className="flex flex-col gap-2">
                <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">
                  Detection Source
                </h3>
                <div className="flex flex-wrap gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    <span className="text-muted-foreground">
                      Live Camera: {summaryStats.liveCam}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-chart-2" />
                    <span className="text-muted-foreground">
                      Image Upload: {summaryStats.imageUpload}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-chart-4" />
                    <span className="text-muted-foreground">
                      Video Upload: {summaryStats.videoUpload}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status */}
              <div className="flex flex-col gap-2">
                <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">
                  Status Breakdown
                </h3>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-success/15 text-success border-success/20 hover:bg-success/15 text-[10px]">
                      Resolved
                    </Badge>
                    <span className="text-muted-foreground">
                      {summaryStats.resolved}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className="bg-warning/15 text-warning border-warning/20 hover:bg-warning/15 text-[10px]">
                      Reviewed
                    </Badge>
                    <span className="text-muted-foreground">
                      {summaryStats.reviewed}
                    </span>
                  </div>
                </div>
              </div>

              {/* Detailed Records Table */}
              {reportFormat === "detailed" && (
                <div className="flex flex-col gap-2">
                  <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">
                    Detailed Records
                  </h3>
                  <div className="overflow-x-auto rounded-md border border-border">
                    <table className="w-full text-[10px]">
                      <thead>
                        <tr className="bg-secondary text-muted-foreground">
                          <th className="px-2 py-1.5 text-left font-medium">#</th>
                          <th className="px-2 py-1.5 text-left font-medium">Date</th>
                          <th className="px-2 py-1.5 text-left font-medium">Time</th>
                          <th className="px-2 py-1.5 text-left font-medium">Type</th>
                          <th className="px-2 py-1.5 text-left font-medium">Source</th>
                          <th className="px-2 py-1.5 text-left font-medium">Conf.</th>
                          <th className="px-2 py-1.5 text-left font-medium">Status</th>
                          <th className="px-2 py-1.5 text-left font-medium">Method</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredDetections.map((d, i) => (
                          <tr
                            key={d.id}
                            className={
                              i % 2 === 0
                                ? "bg-card"
                                : "bg-secondary/30"
                            }
                          >
                            <td className="px-2 py-1.5 text-muted-foreground">
                              {d.id}
                            </td>
                            <td className="px-2 py-1.5 text-foreground">
                              {d.date}
                            </td>
                            <td className="px-2 py-1.5 text-foreground">
                              {d.time}
                            </td>
                            <td className="px-2 py-1.5 font-medium text-foreground">
                              {d.type}
                            </td>
                            <td className="px-2 py-1.5 text-muted-foreground">
                              {d.source}
                            </td>
                            <td className="px-2 py-1.5 text-foreground">
                              {d.confidence}%
                            </td>
                            <td className="px-2 py-1.5">
                              <span
                                className={
                                  d.status === "Resolved"
                                    ? "text-success"
                                    : "text-warning"
                                }
                              >
                                {d.status}
                              </span>
                            </td>
                            <td className="px-2 py-1.5 text-muted-foreground">
                              {d.method}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Footer */}
              <Separator className="bg-border" />
              <p className="text-[10px] text-muted-foreground text-center">
                SentinelAI Weapon Detection System &mdash; Confidential Report
              </p>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
