'use client';

import { useState } from 'react';
import { Plus, Edit2, Trash2, Power, PowerOff } from 'lucide-react';

interface Camera {
  id: string;
  name: string;
  location: string;
  status: 'Online' | 'Offline' | 'Degraded';
  resolution: string;
  fps: number;
  lastSeen: string;
}

const mockCameras: Camera[] = [
  { id: 'CAM001', name: 'Main Entrance', location: 'Building A - Front', status: 'Online', resolution: '1920x1080', fps: 30, lastSeen: '2 sec ago' },
  { id: 'CAM002', name: 'Parking Lot', location: 'Level 1 - North', status: 'Online', resolution: '1920x1080', fps: 30, lastSeen: '1 sec ago' },
  { id: 'CAM003', name: 'Lobby', location: 'Building A - Ground Floor', status: 'Online', resolution: '2560x1440', fps: 30, lastSeen: '3 sec ago' },
  { id: 'CAM004', name: 'Back Exit', location: 'Building B - Rear', status: 'Offline', resolution: '1920x1080', fps: 30, lastSeen: '5 min ago' },
  { id: 'CAM005', name: 'Corridor B', location: 'Building B - 2nd Floor', status: 'Degraded', resolution: '1920x1080', fps: 15, lastSeen: '30 sec ago' },
];

export function CameraManagement() {
  const [cameras, setCameras] = useState(mockCameras);
  const [editingId, setEditingId] = useState<string | null>(null);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Online': return 'bg-green-500/10 text-green-400';
      case 'Offline': return 'bg-red-500/10 text-red-400';
      case 'Degraded': return 'bg-orange-500/10 text-orange-400';
      default: return 'bg-slate-500/10 text-slate-400';
    }
  };

  const toggleCamera = (id: string) => {
    setCameras(cameras.map(cam => 
      cam.id === id 
        ? { ...cam, status: cam.status === 'Online' ? 'Offline' : 'Online' }
        : cam
    ));
  };

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white mb-1">Camera Management</h1>
          <p className="text-sm text-gray-400">Monitor and control multi-camera network</p>
        </div>
        <button className="flex items-center gap-2 text-white px-4 py-2 rounded-lg transition-colors" style={{ backgroundColor: '#2563EB' }}>
          <Plus className="w-4 h-4" />
          Add Camera
        </button>
      </div>

      {/* Camera Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cameras.map((camera) => (
          <div
            key={camera.id}
            className="rounded-lg overflow-hidden border transition-all"
            style={{ backgroundColor: '#0f1115', borderColor: 'rgba(107, 114, 128, 0.5)' }}
          >
            {/* Video Preview Placeholder */}
            <div className="h-48 flex items-center justify-center relative overflow-hidden" style={{ backgroundColor: '#1c1f26' }}>
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center">
                  <div className="text-6xl mb-2">📹</div>
                  <p className="text-gray-500 text-sm">Live Feed</p>
                </div>
              </div>
              <div className="absolute top-3 right-3">
                <span
                  className={`text-xs font-bold px-2 py-1 rounded border`}
                  style={{
                    color: camera.status === 'Online' ? '#10B981' : camera.status === 'Offline' ? '#EF4444' : '#F59E0B',
                    backgroundColor: camera.status === 'Online' ? 'rgba(16, 185, 129, 0.1)' : camera.status === 'Offline' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                    borderColor: camera.status === 'Online' ? 'rgba(16, 185, 129, 0.2)' : camera.status === 'Offline' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                  }}
                >
                  {camera.status}
                </span>
              </div>
            </div>

            {/* Camera Details */}
            <div className="p-4 space-y-3 border-t" style={{ borderColor: 'rgba(107, 114, 128, 0.5)' }}>
              <div>
                <h3 className="font-bold text-white">{camera.name}</h3>
                <p className="text-sm text-gray-400">{camera.location}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <p className="text-gray-500">Resolution</p>
                  <p className="text-white font-semibold">{camera.resolution}</p>
                </div>
                <div>
                  <p className="text-gray-500">FPS</p>
                  <p className="text-white font-semibold">{camera.fps}</p>
                </div>
              </div>

              <p className="text-xs text-gray-500">Last: {camera.lastSeen}</p>

              <div className="flex gap-2 pt-2 border-t" style={{ borderColor: 'rgba(107, 114, 128, 0.5)' }}>
                <button
                  onClick={() => toggleCamera(camera.id)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-colors text-sm font-medium ${
                    camera.status === 'Online'
                      ? 'text-red-400'
                      : 'text-green-400'
                  }`}
                  style={{
                    backgroundColor: camera.status === 'Online' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                  }}
                >
                  {camera.status === 'Online' ? (
                    <>
                      <PowerOff className="w-4 h-4" />
                      Disable
                    </>
                  ) : (
                    <>
                      <Power className="w-4 h-4" />
                      Enable
                    </>
                  )}
                </button>
                <button className="p-2 rounded transition-colors text-blue-400 hover:opacity-80">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button className="p-2 rounded transition-colors text-red-400 hover:opacity-80">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
