'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Calendar, Search, Download } from 'lucide-react'

const historyData = [
  {
    id: 1,
    type: 'Gun',
    location: 'Main Street - Store A',
    camera: 'Camera 1',
    date: '2024-02-25',
    time: '14:32',
    threat: 'High',
    confidence: 98.5,
    evidence: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/07410ca2-97c5-42e6-b52b-099dbeba920d-image-5EA16t39ZPMVBkFXHYbxNcUSOgoL0n.webp',
    action: 'Reported to HQ',
    adminId: 'ADM-2847',
    userId: 'USR-5634',
  },
  {
    id: 2,
    type: 'Knife',
    location: 'Downtown - Avenue B',
    camera: 'Camera 3',
    date: '2024-02-25',
    time: '13:15',
    threat: 'High',
    confidence: 87.2,
    evidence: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/07410ca2-97c5-42e6-b52b-099dbeba920d-image-5EA16t39ZPMVBkFXHYbxNcUSOgoL0n.webp',
    action: 'Officers Dispatched',
    adminId: 'ADM-1923',
    userId: 'USR-7821',
  },
  {
    id: 3,
    type: 'Gun',
    location: 'Park Area - North Gate',
    camera: 'Camera 5',
    date: '2024-02-25',
    time: '12:00',
    threat: 'Medium',
    confidence: 92.1,
    evidence: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/07410ca2-97c5-42e6-b52b-099dbeba920d-image-5EA16t39ZPMVBkFXHYbxNcUSOgoL0n.webp',
    action: 'Investigation Ongoing',
    adminId: 'ADM-3156',
    userId: 'USR-4298',
  },
  {
    id: 4,
    type: 'Knife',
    location: 'Shopping Center - Entrance',
    camera: 'Camera 2',
    date: '2024-02-24',
    time: '22:45',
    threat: 'Medium',
    confidence: 85.3,
    evidence: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/07410ca2-97c5-42e6-b52b-099dbeba920d-image-5EA16t39ZPMVBkFXHYbxNcUSOgoL0n.webp',
    action: 'Investigation Ongoing',
    adminId: 'ADM-2847',
    userId: 'USR-6745',
  },
  {
    id: 5,
    type: 'Gun',
    location: 'Parking Lot - Zone C',
    camera: 'Camera 4',
    date: '2024-02-24',
    time: '19:30',
    threat: 'Low',
    confidence: 79.8,
    evidence: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/07410ca2-97c5-42e6-b52b-099dbeba920d-image-5EA16t39ZPMVBkFXHYbxNcUSOgoL0n.webp',
    action: 'No Action Required',
    adminId: 'ADM-4521',
    userId: 'USR-3012',
  },
  {
    id: 6,
    type: 'Knife',
    location: 'Street Corner - Alley',
    camera: 'Camera 6',
    date: '2024-02-24',
    time: '15:20',
    threat: 'High',
    confidence: 88.5,
    evidence: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/07410ca2-97c5-42e6-b52b-099dbeba920d-image-5EA16t39ZPMVBkFXHYbxNcUSOgoL0n.webp',
    action: 'Arrest Made',
    adminId: 'ADM-5634',
    userId: 'USR-1847',
  },
]

const actionOptions = [
  'Reported to HQ',
  'Officers Dispatched',
  'Investigation Ongoing',
  'No Action Required',
  'Arrest Made',
]

const getActionColor = (action: string) => {
  switch (action) {
    case 'Reported to HQ':
      return 'bg-blue-500/20 text-blue-500 border-blue-500/30'
    case 'Officers Dispatched':
      return 'bg-purple-500/20 text-purple-500 border-purple-500/30'
    case 'Investigation Ongoing':
      return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30'
    case 'No Action Required':
      return 'bg-gray-500/20 text-gray-500 border-gray-500/30'
    case 'Arrest Made':
      return 'bg-green-500/20 text-green-500 border-green-500/30'
    default:
      return 'bg-purple-500/20 text-purple-500 border-purple-500/30'
  }
}

const getThreatColor = (threat: string) => {
  switch (threat) {
    case 'High':
      return 'bg-red-500/20 text-red-500 border-red-500/30'
    case 'Medium':
      return 'bg-orange-500/20 text-orange-500 border-orange-500/30'
    default:
      return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30'
  }
}

export default function HistoryPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [selectedRecord, setSelectedRecord] = useState<(typeof historyData)[0] | null>(null)
  const [records, setRecords] = useState(historyData)
  const [showActionMenu, setShowActionMenu] = useState<number | null>(null)

  const filteredHistory = records.filter((record) => {
    const matchesSearch =
      record.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.camera.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesDate = !dateFilter || record.date === dateFilter
    
    return matchesSearch && matchesDate
  })

  const handleActionChange = (recordId: number, newAction: string) => {
    setRecords(records.map(r => r.id === recordId ? { ...r, action: newAction } : r))
    if (selectedRecord && selectedRecord.id === recordId) {
      setSelectedRecord({ ...selectedRecord, action: newAction })
    }
    setShowActionMenu(null)
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Detection History</h1>
        <p className="text-muted-foreground mt-1">View past incidents and alerts with detailed evidence</p>
      </div>

      {/* Filters */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-4 h-4" />
            Search & Filter
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Search</label>
              <Input
                placeholder="Search by location, weapon type, or camera..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-input border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Date</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Calendar className="absolute left-3 top-3 w-4 h-4 text-muted-foreground pointer-events-none" />
                  <Input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="bg-input border-border pl-9"
                  />
                </div>
                {dateFilter && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDateFilter('')}
                    className="px-3"
                  >
                    Clear
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-blue-950/30 border border-blue-900/50 text-xs text-blue-300">
            Showing {filteredHistory.length} of {historyData.length} records
          </div>
        </CardContent>
      </Card>

      {/* History Table */}
      <div className="space-y-3">
        {filteredHistory.length > 0 ? (
          <>
            {filteredHistory.map((record) => (
              <Card
                key={record.id}
                className="border-border cursor-pointer hover:border-sidebar-primary/50 transition-colors overflow-hidden"
                onClick={() => setSelectedRecord(record)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-4 flex-wrap lg:flex-nowrap">
                    {/* Evidence Thumbnail */}
                    <div className="flex-shrink-0">
                      <img
                        src={record.evidence}
                        alt="Evidence"
                        className="w-16 h-16 rounded object-cover border border-border"
                      />
                    </div>

                    {/* Main Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-card-foreground">{record.type} Detected</h3>
                        <Badge variant="outline" className={getThreatColor(record.threat)}>
                          {record.threat}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-1">{record.location}</p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs text-muted-foreground">
                        <div>
                          <span>Camera:</span> <span className="font-mono text-card-foreground">{record.camera}</span>
                        </div>
                        <div>
                          <span>Date:</span> <span className="text-card-foreground">{record.date}</span>
                        </div>
                        <div>
                          <span>Time:</span> <span className="text-card-foreground">{record.time}</span>
                        </div>
                        <div>
                          <span>Confidence:</span> <span className="text-card-foreground">{record.confidence}%</span>
                        </div>
                      </div>
                    </div>

                    {/* Action & Details */}
                    <div className="flex flex-col items-end gap-2">
                      <div className="relative">
                        <Badge 
                          variant="outline" 
                          className={`${getActionColor(record.action)} cursor-pointer hover:opacity-80 transition-opacity`}
                          onClick={(e) => {
                            e.stopPropagation()
                            setShowActionMenu(showActionMenu === record.id ? null : record.id)
                          }}
                        >
                          {record.action}
                        </Badge>
                        {showActionMenu === record.id && (
                          <div className="absolute right-0 mt-2 w-48 bg-card border border-border rounded-lg shadow-lg z-10 overflow-hidden">
                            {actionOptions.map((action) => (
                              <button
                                key={action}
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleActionChange(record.id, action)
                                }}
                                className={`w-full px-3 py-2 text-sm text-left hover:bg-secondary/50 transition-colors ${
                                  record.action === action ? 'bg-secondary border-l-2 border-primary' : ''
                                }`}
                              >
                                <Badge variant="outline" className={`${getActionColor(action)} text-xs`}>
                                  {action}
                                </Badge>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1"
                        onClick={(e) => {
                          e.stopPropagation()
                        }}
                      >
                        <Download className="w-3 h-3" />
                        Evidence
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </>
        ) : (
          <Card className="border-border">
            <CardContent className="p-8 text-center">
              <Search className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-muted-foreground">No records found matching your filters</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Total Records</p>
            <p className="text-2xl font-bold text-card-foreground">{filteredHistory.length}</p>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">High Threats</p>
            <p className="text-2xl font-bold text-red-500">{filteredHistory.filter(r => r.threat === 'High').length}</p>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Guns Detected</p>
            <p className="text-2xl font-bold text-blue-500">{filteredHistory.filter(r => r.type === 'Gun').length}</p>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Knives Detected</p>
            <p className="text-2xl font-bold text-orange-500">{filteredHistory.filter(r => r.type === 'Knife').length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Record Detail Modal */}
      {selectedRecord && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-auto"
          onClick={() => setSelectedRecord(null)}
        >
          <Card className="w-full max-w-2xl border-border" onClick={(e) => e.stopPropagation()}>
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle>{selectedRecord.type} Detection Record</CardTitle>
                <CardDescription>{selectedRecord.date} at {selectedRecord.time}</CardDescription>
              </div>
              <button
                onClick={() => setSelectedRecord(null)}
                className="text-muted-foreground hover:text-foreground text-xl font-bold"
              >
                ×
              </button>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Evidence Image */}
              <div className="rounded-lg overflow-hidden border border-border">
                <img
                  src={selectedRecord.evidence}
                  alt="Evidence"
                  className="w-full h-auto"
                />
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg border border-border bg-sidebar-accent/20">
                  <p className="text-xs text-muted-foreground mb-1">Location</p>
                  <p className="font-semibold text-card-foreground">{selectedRecord.location}</p>
                </div>
                <div className="p-3 rounded-lg border border-border bg-sidebar-accent/20">
                  <p className="text-xs text-muted-foreground mb-1">Camera</p>
                  <p className="font-mono text-card-foreground">{selectedRecord.camera}</p>
                </div>
                <div className="p-3 rounded-lg border border-border bg-sidebar-accent/20">
                  <p className="text-xs text-muted-foreground mb-1">Weapon Type</p>
                  <p className="font-semibold text-card-foreground">{selectedRecord.type}</p>
                </div>
                <div className="p-3 rounded-lg border border-border bg-sidebar-accent/20">
                  <p className="text-xs text-muted-foreground mb-1">Confidence</p>
                  <p className="font-semibold text-card-foreground">{selectedRecord.confidence}%</p>
                </div>
                <div className="p-3 rounded-lg border border-border bg-sidebar-accent/20">
                  <p className="text-xs text-muted-foreground mb-1">Threat Level</p>
                  <Badge variant="outline" className={getThreatColor(selectedRecord.threat)}>
                    {selectedRecord.threat}
                  </Badge>
                </div>
                <div className="p-3 rounded-lg border border-border bg-sidebar-accent/20">
                  <p className="text-xs text-muted-foreground mb-1">Action Taken</p>
                  <Badge variant="outline" className={getActionColor(selectedRecord.action)}>
                    {selectedRecord.action}
                  </Badge>
                </div>
                <div className="p-3 rounded-lg border border-border bg-sidebar-accent/20">
                  <p className="text-xs text-muted-foreground mb-1">Reported by Admin</p>
                  <p className="font-mono text-card-foreground text-sm">{selectedRecord.adminId}</p>
                </div>
                <div className="p-3 rounded-lg border border-border bg-sidebar-accent/20">
                  <p className="text-xs text-muted-foreground mb-1">User ID</p>
                  <p className="font-mono text-card-foreground text-sm">{selectedRecord.userId}</p>
                </div>
              </div>

              {/* Action Menu */}
              <div className="pt-4 border-t border-border">
                <p className="text-sm font-medium text-foreground mb-3">Update Action Status</p>
                <div className="grid grid-cols-2 gap-2">
                  {actionOptions.map((action) => (
                    <Button
                      key={action}
                      variant={selectedRecord.action === action ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleActionChange(selectedRecord.id, action)}
                      className={selectedRecord.action === action ? 'bg-primary hover:bg-primary' : ''}
                    >
                      {action}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Download Button */}
              <div className="flex gap-2 pt-4 border-t border-border">
                <Button className="flex-1 bg-blue-600 hover:bg-blue-700 gap-2">
                  <Download className="w-4 h-4" />
                  Download Evidence
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
