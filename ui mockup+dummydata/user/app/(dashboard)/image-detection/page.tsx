"use client"

import { useState, useCallback } from "react"
import { Upload, Crosshair, ImageIcon, X } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

interface Detection {
  label: string
  confidence: number
  x: number
  y: number
  width: number
  height: number
}

const mockDetections: Detection[] = [
  { label: "Handgun", confidence: 94.2, x: 120, y: 80, width: 140, height: 100 },
  { label: "Knife", confidence: 87.5, x: 320, y: 200, width: 80, height: 120 },
]

export default function ImageDetectionPage() {
  const [image, setImage] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isDetecting, setIsDetecting] = useState(false)
  const [detections, setDetections] = useState<Detection[]>([])
  const [detected, setDetected] = useState(false)

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setImage(event.target?.result as string)
        setDetected(false)
        setDetections([])
      }
      reader.readAsDataURL(file)
    }
  }, [])

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file && file.type.startsWith("image/")) {
        const reader = new FileReader()
        reader.onload = (event) => {
          setImage(event.target?.result as string)
          setDetected(false)
          setDetections([])
        }
        reader.readAsDataURL(file)
      }
    },
    []
  )

  const handleDetect = useCallback(() => {
    setIsDetecting(true)
    setTimeout(() => {
      setDetections(mockDetections)
      setIsDetecting(false)
      setDetected(true)
    }, 2000)
  }, [])

  const clearImage = () => {
    setImage(null)
    setDetections([])
    setDetected(false)
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground tracking-tight">
          Image Detection
        </h2>
        <p className="text-sm text-muted-foreground">
          Upload an image to detect weapons using AI
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload Area */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">
              Upload Image
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!image ? (
              <label
                onDrop={handleDrop}
                onDragOver={(e) => {
                  e.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={() => setIsDragging(false)}
                className={`flex flex-col items-center justify-center gap-4 p-12 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${
                  isDragging
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-muted-foreground"
                }`}
              >
                <div className="flex items-center justify-center w-14 h-14 rounded-full bg-secondary">
                  <Upload className="w-6 h-6 text-muted-foreground" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-card-foreground">
                    Drag and drop your image here
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    or click to browse (PNG, JPG, WEBP)
                  </p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="relative">
                <button
                  onClick={clearImage}
                  className="absolute top-2 right-2 z-10 p-1 rounded-full bg-background/80 text-foreground hover:bg-background transition-colors"
                  aria-label="Remove image"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="relative rounded-xl overflow-hidden border border-border">
                  <img
                    src={image}
                    alt="Uploaded for detection"
                    className="w-full h-auto max-h-[400px] object-contain bg-secondary/30"
                  />
                  {detected &&
                    detections.map((det, i) => (
                      <div
                        key={i}
                        className="absolute border-2 rounded"
                        style={{
                          left: `${(det.x / 500) * 100}%`,
                          top: `${(det.y / 400) * 100}%`,
                          width: `${(det.width / 500) * 100}%`,
                          height: `${(det.height / 400) * 100}%`,
                          borderColor:
                            det.label === "Handgun"
                              ? "oklch(0.55 0.22 25)"
                              : "oklch(0.75 0.15 65)",
                        }}
                      >
                        <span
                          className="absolute -top-5 left-0 px-1.5 py-0.5 text-[10px] font-bold rounded text-foreground"
                          style={{
                            backgroundColor:
                              det.label === "Handgun"
                                ? "oklch(0.55 0.22 25)"
                                : "oklch(0.75 0.15 65)",
                          }}
                        >
                          {det.label} {det.confidence}%
                        </span>
                      </div>
                    ))}
                </div>
                <div className="mt-4">
                  <Button
                    onClick={handleDetect}
                    disabled={isDetecting}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    {isDetecting ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                        Analyzing...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <Crosshair className="w-4 h-4" />
                        Detect Weapons
                      </span>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">
              Detection Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!detected && !isDetecting && (
              <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                <div className="flex items-center justify-center w-14 h-14 rounded-full bg-secondary">
                  <ImageIcon className="w-6 h-6 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">
                  Upload an image and click detect to see results
                </p>
              </div>
            )}

            {isDetecting && (
              <div className="flex flex-col items-center justify-center gap-4 py-16">
                <div className="w-12 h-12 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
                <p className="text-sm text-muted-foreground">
                  Analyzing image for weapons...
                </p>
                <Progress value={66} className="w-48 h-1.5" />
              </div>
            )}

            {detected && detections.length > 0 && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                  <Crosshair className="w-4 h-4 text-destructive" />
                  <span className="text-sm font-medium text-destructive">
                    {detections.length} weapon(s) detected
                  </span>
                </div>

                {detections.map((det, i) => (
                  <div
                    key={i}
                    className="flex flex-col gap-3 p-4 rounded-lg bg-secondary/50 border border-border"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-card-foreground">
                        {det.label}
                      </span>
                      <Badge
                        className={
                          det.confidence > 90
                            ? "bg-destructive/15 text-destructive border-destructive/20 hover:bg-destructive/15"
                            : "bg-warning/15 text-warning border-warning/20 hover:bg-warning/15"
                        }
                      >
                        {det.confidence > 90 ? "High" : "Medium"}
                      </Badge>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">
                          Confidence
                        </span>
                        <span className="font-mono text-card-foreground">
                          {det.confidence}%
                        </span>
                      </div>
                      <Progress
                        value={det.confidence}
                        className="h-1.5"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                      <span>
                        Position: ({det.x}, {det.y})
                      </span>
                      <span>
                        Size: {det.width}x{det.height}px
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
