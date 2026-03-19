"use client"

import { useState, useCallback, useRef } from "react"
import { Upload, Play, Pause, Video, AlertTriangle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

interface TimelineMarker {
  time: number
  label: string
  confidence: number
}

const mockMarkers: TimelineMarker[] = [
  { time: 12, label: "Handgun", confidence: 93.1 },
  { time: 34, label: "Knife", confidence: 85.7 },
  { time: 58, label: "Handgun", confidence: 91.4 },
]

export default function VideoDetectionPage() {
  const [videoSrc, setVideoSrc] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analyzed, setAnalyzed] = useState(false)
  const [progress, setProgress] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const videoRef = useRef<HTMLVideoElement>(null)
  const totalDuration = 72

  const handleVideoUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file && file.type.startsWith("video/")) {
        const url = URL.createObjectURL(file)
        setVideoSrc(url)
        setAnalyzed(false)
        setProgress(0)
      }
    },
    []
  )

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith("video/")) {
      const url = URL.createObjectURL(file)
      setVideoSrc(url)
      setAnalyzed(false)
      setProgress(0)
    }
  }, [])

  const handleAnalyze = () => {
    setIsAnalyzing(true)
    setProgress(0)
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          setIsAnalyzing(false)
          setAnalyzed(true)
          return 100
        }
        return prev + 2
      })
    }, 60)
  }

  const togglePlayback = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause()
      } else {
        videoRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground tracking-tight">
          Video Detection
        </h2>
        <p className="text-sm text-muted-foreground">
          Upload a video to scan for weapons frame by frame
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Video Player */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <Card className="bg-card border-border">
            <CardContent className="p-4">
              {!videoSrc ? (
                <label
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                  className="flex flex-col items-center justify-center gap-4 p-16 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-muted-foreground transition-colors"
                >
                  <div className="flex items-center justify-center w-14 h-14 rounded-full bg-secondary">
                    <Upload className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-card-foreground">
                      Drag and drop your video here
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      or click to browse (MP4, MOV, AVI)
                    </p>
                  </div>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleVideoUpload}
                    className="hidden"
                  />
                </label>
              ) : (
                <div className="flex flex-col gap-3">
                  <div className="relative rounded-xl overflow-hidden bg-secondary/30 aspect-video">
                    <video
                      ref={videoRef}
                      src={videoSrc}
                      className="w-full h-full object-contain"
                      onTimeUpdate={(e) =>
                        setCurrentTime(
                          Math.floor(
                            (e.target as HTMLVideoElement).currentTime
                          )
                        )
                      }
                    />
                    {analyzed &&
                      mockMarkers.some(
                        (m) => Math.abs(m.time - currentTime) < 2
                      ) && (
                        <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-destructive/90 text-destructive-foreground">
                          <AlertTriangle className="w-4 h-4" />
                          <span className="text-xs font-bold">
                            WEAPON DETECTED
                          </span>
                        </div>
                      )}
                  </div>

                  {/* Controls */}
                  <div className="flex items-center gap-3">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={togglePlayback}
                      className="bg-secondary text-secondary-foreground hover:bg-secondary/80"
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                    </Button>
                    <span className="text-xs font-mono text-muted-foreground">
                      {Math.floor(currentTime / 60)}:
                      {(currentTime % 60).toString().padStart(2, "0")} /{" "}
                      {Math.floor(totalDuration / 60)}:
                      {(totalDuration % 60).toString().padStart(2, "0")}
                    </span>
                    <div className="flex-1" />
                    <Button
                      size="sm"
                      onClick={handleAnalyze}
                      disabled={isAnalyzing}
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      {isAnalyzing ? "Analyzing..." : "Analyze Video"}
                    </Button>
                  </div>

                  {/* Timeline */}
                  <div className="relative">
                    <div className="h-8 rounded-lg bg-secondary/50 border border-border relative overflow-hidden">
                      {analyzed &&
                        mockMarkers.map((marker, i) => (
                          <button
                            key={i}
                            className="absolute top-0 bottom-0 w-1.5 bg-destructive hover:bg-destructive/80 cursor-pointer transition-colors"
                            style={{
                              left: `${(marker.time / totalDuration) * 100}%`,
                            }}
                            title={`${marker.label} - ${marker.confidence}% at ${marker.time}s`}
                            aria-label={`Detection at ${marker.time} seconds: ${marker.label}`}
                          />
                        ))}
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-primary z-10"
                        style={{
                          left: `${(currentTime / totalDuration) * 100}%`,
                        }}
                      />
                    </div>
                    {analyzed && (
                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex items-center gap-1.5">
                          <div className="w-2 h-2 rounded-full bg-destructive" />
                          <span className="text-[10px] text-muted-foreground">
                            Detection points
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div className="w-2 h-2 rounded-full bg-primary" />
                          <span className="text-[10px] text-muted-foreground">
                            Current position
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {isAnalyzing && (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Analyzing frames...</span>
                        <span>{progress}%</span>
                      </div>
                      <Progress value={progress} className="h-1.5" />
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Detection List */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">
              Detected Events
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              {analyzed
                ? `${mockMarkers.length} detections found`
                : "Upload and analyze a video"}
            </p>
          </CardHeader>
          <CardContent>
            {!analyzed ? (
              <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
                <div className="flex items-center justify-center w-14 h-14 rounded-full bg-secondary">
                  <Video className="w-6 h-6 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground">
                  No analysis results yet
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {mockMarkers.map((marker, i) => (
                  <div
                    key={i}
                    className="flex flex-col gap-2 p-3 rounded-lg bg-secondary/50 border border-border"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-card-foreground">
                        {marker.label}
                      </span>
                      <Badge className="bg-destructive/15 text-destructive border-destructive/20 hover:bg-destructive/15">
                        {marker.confidence}%
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>
                        Timestamp: {Math.floor(marker.time / 60)}:
                        {(marker.time % 60).toString().padStart(2, "0")}
                      </span>
                    </div>
                    <Progress value={marker.confidence} className="h-1" />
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
