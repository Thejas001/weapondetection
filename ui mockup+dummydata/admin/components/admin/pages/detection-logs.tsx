'use client';

import { useState } from 'react';
import { Search, Filter, Download, Eye } from 'lucide-react';

interface Detection {
  id: string;
  cameraId: string;
  weaponType: string;
  confidence: number;
  timestamp: string;
  location: string;
  evidence: string;
}

const mockDetections: Detection[] = [
  { id: 'D001', cameraId: 'CAM003', weaponType: 'Gun', confidence: 94.2, timestamp: '2024-02-24 14:32', location: 'Main Entrance', evidence: 'frame_001.jpg' },
  { id: 'D002', cameraId: 'CAM007', weaponType: 'Knife', confidence: 87.5, timestamp: '2024-02-24 14:15', location: 'Parking Lot', evidence: 'frame_002.jpg' },
  { id: 'D003', cameraId: 'CAM001', weaponType: 'Gun', confidence: 91.8, timestamp: '2024-02-24 13:48', location: 'Lobby', evidence: 'frame_003.jpg' },
  { id: 'D004', cameraId: 'CAM005', weaponType: 'Knife', confidence: 78.3, timestamp: '2024-02-24 12:22', location: 'Corridor B', evidence: 'frame_004.jpg' },
  { id: 'D005', cameraId: 'CAM002', weaponType: 'Gun', confidence: 89.7, timestamp: '2024-02-24 11:05', location: 'Side Gate', evidence: 'frame_005.jpg' },
];

export function DetectionLogs() {
  const [detections] = useState(mockDetections);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  const filteredDetections = detections.filter(d => {
    const matchesSearch = d.cameraId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         d.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || d.weaponType === filterType;
    return matchesSearch && matchesType;
  });

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 90) return 'text-green-400';
    if (confidence >= 80) return 'text-yellow-400';
    return 'text-orange-400';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Detection Logs</h1>
          <p className="text-slate-400 mt-1">View detection history and evidence</p>
        </div>
        <button className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-600 text-white px-4 py-2 rounded-lg transition-colors">
          <Download className="w-4 h-4" />
          Export
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search by camera or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
        <div className="flex gap-2">
          <Filter className="w-4 h-4 text-slate-400 my-auto" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500"
          >
            <option value="all">All Weapons</option>
            <option value="Gun">Gun</option>
            <option value="Knife">Knife</option>
          </select>
        </div>
      </div>

      {/* Detection Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredDetections.map((detection) => (
          <div
            key={detection.id}
            className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden hover:border-slate-700 transition-colors"
          >
            {/* Evidence Preview */}
            <div className="bg-slate-800 h-40 flex items-center justify-center relative overflow-hidden">
              <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-2">📷</div>
                  <p className="text-slate-500 text-sm">{detection.evidence}</p>
                </div>
              </div>
              <div className="absolute top-3 right-3">
                <span className={`text-xs font-bold px-2 py-1 rounded bg-blue-500/20 text-blue-400`}>
                  {detection.weaponType}
                </span>
              </div>
            </div>

            {/* Detection Details */}
            <div className="p-4 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-white">{detection.location}</h3>
                  <span className={`text-sm font-bold ${getConfidenceColor(detection.confidence)}`}>
                    {detection.confidence}%
                  </span>
                </div>
                <p className="text-sm text-slate-400">ID: {detection.id}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <p className="text-slate-500">Camera</p>
                  <p className="text-white font-semibold">{detection.cameraId}</p>
                </div>
                <div>
                  <p className="text-slate-500">Time</p>
                  <p className="text-white font-semibold">{detection.timestamp}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex gap-2">
                <button className="flex-1 flex items-center justify-center gap-2 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 py-2 rounded-lg transition-colors text-sm font-medium">
                  <Eye className="w-4 h-4" />
                  View
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 py-2 rounded-lg transition-colors text-sm font-medium">
                  <Download className="w-4 h-4" />
                  Download
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
