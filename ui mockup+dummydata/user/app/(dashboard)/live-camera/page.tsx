"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import {
  Camera,
  CameraOff,
  AlertTriangle,
  Volume2,
  Check,
  Maximize2,
  X,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface CameraFeed {
  id: string
  label: string
  location: string
  status: "online" | "offline" | "alert"
}

const cameras: CameraFeed[] = [
  { id: "cam1", label: "CAM 1", location: "Main Entrance", status: "online" },
  { id: "cam2", label: "CAM 2", location: "Lobby Area", status: "online" },
  { id: "cam3", label: "CAM 3", location: "Parking Lot A", status: "online" },
  { id: "cam4", label: "CAM 4", location: "Corridor B", status: "offline" },
  { id: "cam5", label: "CAM 5", location: "Side Gate", status: "online" },
  { id: "cam6", label: "CAM 6", location: "Rear Exit", status: "online" },
]

function CameraTile({
  camera,
  isExpanded,
  onExpand,
  onAlertTriggered,
}: {
  camera: CameraFeed
  isExpanded: boolean
  onExpand: (id: string | null) => void
  onAlertTriggered: (cam: CameraFeed) => void
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isStreaming, setIsStreaming] = useState(false)
  const [localAlert, setLocalAlert] = useState(false)
  const streamRef = useRef<MediaStream | null>(null)

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        streamRef.current = stream
        setIsStreaming(true)
      }
    } catch {
      // camera access denied or unavailable
    }
  }, [])

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setIsStreaming(false)
    setLocalAlert(false)
  }, [])

  // Simulate a detection on cam1 after 6 seconds
  useEffect(() => {
    if (!isStreaming || camera.id !== "cam1") return
    const timeout = setTimeout(() => {
      setLocalAlert(true)
      onAlertTriggered(camera)
    }, 6000)
    return () => clearTimeout(timeout)
  }, [isStreaming, camera, onAlertTriggered])

  const isOffline = camera.status === "offline"

  return (
    <Card
      className={cn(
        "bg-card border-border overflow-hidden transition-all",
        isExpanded && "col-span-full row-span-2",
        localAlert && "border-destructive"
      )}
    >
      <CardHeader className="p-3 pb-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "w-2 h-2 rounded-full",
                isOffline
                  ? "bg-muted-foreground"
                  : localAlert
                  ? "bg-destructive animate-pulse"
                  : isStreaming
                  ? "bg-success"
                  : "bg-warning"
              )}
            />
            <CardTitle className="text-xs font-semibold text-card-foreground tracking-wide">
              {camera.label}
            </CardTitle>
            <span className="text-[10px] text-muted-foreground">
              {camera.location}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {isStreaming && (
              <Badge className="bg-destructive/15 text-destructive border-destructive/20 hover:bg-destructive/15 text-[9px] px-1.5 py-0">
                LIVE
              </Badge>
            )}
            {!isOffline && (
              <button
                onClick={() => onExpand(isExpanded ? null : camera.id)}
                className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                aria-label={isExpanded ? "Minimize camera" : "Expand camera"}
              >
                {isExpanded ? (
                  <X className="w-3.5 h-3.5" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-3">
        <div
          className={cn(
            "relative rounded-lg overflow-hidden bg-secondary/30",
            isExpanded ? "aspect-video" : "aspect-video"
          )}
        >
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
          {!isStreaming && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
              {isOffline ? (
                <>
                  <CameraOff className="w-6 h-6 text-muted-foreground/50" />
                  <span className="text-[10px] text-muted-foreground">
                    Camera offline
                  </span>
                </>
              ) : (
                <>
                  <Camera className="w-6 h-6 text-muted-foreground/50" />
                  <span className="text-[10px] text-muted-foreground">
                    No feed
                  </span>
                </>
              )}
            </div>
          )}
          {localAlert && (
            <div className="absolute inset-0 border-2 border-destructive rounded-lg animate-pulse pointer-events-none" />
          )}
          {localAlert && (
            <div className="absolute top-2 left-2 flex items-center gap-1.5 px-2 py-1 rounded bg-destructive text-destructive-foreground">
              <AlertTriangle className="w-3 h-3" />
              <span className="text-[10px] font-bold">WEAPON DETECTED</span>
            </div>
          )}
          {/* Timestamp overlay */}
          {isStreaming && (
            <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-background/70 text-[9px] font-mono text-muted-foreground">
              {camera.label} - LIVE
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 mt-2">
          {!isOffline &&
            (!isStreaming ? (
              <Button
                onClick={startCamera}
                size="sm"
                className="h-7 text-[10px] bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Camera className="w-3 h-3 mr-1" />
                Connect
              </Button>
            ) : (
              <Button
                onClick={stopCamera}
                size="sm"
                variant="secondary"
                className="h-7 text-[10px] bg-secondary text-secondary-foreground hover:bg-secondary/80"
              >
                <CameraOff className="w-3 h-3 mr-1" />
                Disconnect
              </Button>
            ))}
          {isOffline && (
            <Badge className="bg-secondary text-muted-foreground border-border hover:bg-secondary text-[10px]">
              Offline
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default function LiveCameraPage() {
  const [expandedCamera, setExpandedCamera] = useState<string | null>(null)
  const [alertActive, setAlertActive] = useState(false)
  const [alertData, setAlertData] = useState<{
    type: string
    confidence: number
    source: string
  } | null>(null)

  const handleAlertTriggered = useCallback((cam: CameraFeed) => {
    setAlertActive(true)
    setAlertData({
      type: "Handgun",
      confidence: 94.7,
      source: `${cam.label} - ${cam.location}`,
    })
  }, [])

  const acknowledgeAlert = () => {
    setAlertActive(false)
    setAlertData(null)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground tracking-tight">
            Live Camera Detection
          </h2>
          <p className="text-sm text-muted-foreground">
            Multi-camera real-time weapon detection monitoring
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className="bg-success/15 text-success border-success/20 hover:bg-success/15 text-xs">
            {cameras.filter((c) => c.status !== "offline").length} Online
          </Badge>
          <Badge className="bg-secondary text-muted-foreground border-border hover:bg-secondary text-xs">
            {cameras.filter((c) => c.status === "offline").length} Offline
          </Badge>
        </div>
      </div>

      {/* Alert Overlay */}
      {alertActive && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="relative w-full max-w-md mx-4">
            <div className="absolute inset-0 rounded-2xl bg-destructive/20 animate-pulse" />
            <Card className="relative border-2 border-destructive bg-card">
              <CardContent className="flex flex-col items-center gap-5 p-8">
                <div className="flex items-center justify-center w-20 h-20 rounded-full bg-destructive/15 border-2 border-destructive animate-pulse">
                  <AlertTriangle className="w-10 h-10 text-destructive" />
                </div>
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-destructive tracking-tight">
                    WEAPON DETECTED
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Immediate attention required
                  </p>
                </div>
                {alertData && (
                  <div className="flex flex-col gap-2 w-full p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        Type
                      </span>
                      <span className="text-sm font-bold text-card-foreground">
                        {alertData.type}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        Confidence
                      </span>
                      <span className="text-sm font-bold text-destructive">
                        {alertData.confidence}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        Source
                      </span>
                      <span className="text-sm font-bold text-card-foreground">
                        {alertData.source}
                      </span>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-2 text-xs text-destructive">
                  <Volume2 className="w-4 h-4 animate-pulse" />
                  <span className="font-medium uppercase tracking-wider">
                    Alert active - action required
                  </span>
                </div>
                <Button
                  onClick={acknowledgeAlert}
                  size="lg"
                  className="w-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Acknowledge Alert
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Camera Grid */}
      <div
        className={cn(
          "grid gap-4",
          expandedCamera
            ? "grid-cols-1"
            : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
        )}
      >
        {cameras
          .filter((cam) => !expandedCamera || cam.id === expandedCamera)
          .map((camera) => (
            <CameraTile
              key={camera.id}
              camera={camera}
              isExpanded={expandedCamera === camera.id}
              onExpand={setExpandedCamera}
              onAlertTriggered={handleAlertTriggered}
            />
          ))}
      </div>
    </div>
  )
}
