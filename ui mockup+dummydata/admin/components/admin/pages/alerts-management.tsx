'use client';

import { useState } from 'react';
import { Search, Check, Archive, Trash2, AlertTriangle, Send } from 'lucide-react';

interface Alert {
  id: string;
  cameraId: string;
  location: string;
  weaponType: string;
  confidence: number;
  threatLevel: 'Low' | 'Medium' | 'High';
  timestamp: string;
  status: 'Unresolved' | 'Acknowledged' | 'Resolved';
  reportedBy: string;
  forwardedToPolice?: boolean;
}

const mockAlerts: Alert[] = [
  { id: 'A001', cameraId: 'CAM003', location: 'Main Entrance', weaponType: 'Gun', confidence: 94.2, threatLevel: 'High', timestamp: '2 min ago', status: 'Unresolved', reportedBy: 'John Smith' },
  { id: 'A002', cameraId: 'CAM007', location: 'Parking Lot', weaponType: 'Knife', confidence: 87.5, threatLevel: 'High', timestamp: '15 min ago', status: 'Acknowledged', reportedBy: 'Sarah Johnson' },
  { id: 'A003', cameraId: 'CAM001', location: 'Lobby', weaponType: 'Gun', confidence: 91.8, threatLevel: 'High', timestamp: '1 hour ago', status: 'Resolved', reportedBy: 'Mike Chen' },
  { id: 'A004', cameraId: 'CAM005', location: 'Corridor B', weaponType: 'Knife', confidence: 78.3, threatLevel: 'Medium', timestamp: '3 hours ago', status: 'Resolved', reportedBy: 'Emma Davis' },
];

export function AlertsManagement() {
  const [alerts, setAlerts] = useState(mockAlerts);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filteredAlerts = alerts.filter(alert => 
    filterStatus === 'all' || alert.status === filterStatus
  );

  const getThreatColor = (level: string) => {
    switch(level) {
      case 'High': return 'bg-red-500/10 text-red-400';
      case 'Medium': return 'bg-orange-500/10 text-orange-400';
      case 'Low': return 'bg-yellow-500/10 text-yellow-400';
      default: return 'bg-slate-500/10 text-slate-400';
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Unresolved': return 'border-red-500/30 bg-red-500/5';
      case 'Acknowledged': return 'border-orange-500/30 bg-orange-500/5';
      case 'Resolved': return 'border-green-500/30 bg-green-500/5';
      default: return 'border-slate-500/30 bg-slate-500/5';
    }
  };

  const handleAcknowledge = (id: string) => {
    setAlerts(alerts.map(a => a.id === id ? { ...a, status: 'Acknowledged' } : a));
  };

  const handleResolve = (id: string) => {
    setAlerts(alerts.map(a => a.id === id ? { ...a, status: 'Resolved' } : a));
  };

  const handleDelete = (id: string) => {
    setAlerts(alerts.filter(a => a.id !== id));
  };

  const handleForwardToPolice = (id: string) => {
    setAlerts(alerts.map(a => a.id === id ? { ...a, forwardedToPolice: true } : a));
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-xl font-bold text-white mb-1">Alerts Management</h1>
        <p className="text-sm text-gray-400">View and manage detection alerts</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="rounded-lg p-4 border" style={{ backgroundColor: '#1c1f26', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
          <p className="text-gray-400 text-sm">Unresolved</p>
          <p className="text-2xl font-bold text-red-400">{alerts.filter(a => a.status === 'Unresolved').length}</p>
        </div>
        <div className="rounded-lg p-4 border" style={{ backgroundColor: '#1c1f26', borderColor: 'rgba(245, 158, 11, 0.3)' }}>
          <p className="text-gray-400 text-sm">Acknowledged</p>
          <p className="text-2xl font-bold text-yellow-400">{alerts.filter(a => a.status === 'Acknowledged').length}</p>
        </div>
        <div className="rounded-lg p-4 border" style={{ backgroundColor: '#1c1f26', borderColor: 'rgba(16, 185, 129, 0.3)' }}>
          <p className="text-gray-400 text-sm">Resolved</p>
          <p className="text-2xl font-bold text-green-400">{alerts.filter(a => a.status === 'Resolved').length}</p>
        </div>
        <div className="rounded-lg p-4 border" style={{ backgroundColor: '#1c1f26', borderColor: 'rgba(107, 114, 128, 0.5)' }}>
          <p className="text-gray-400 text-sm">Total Alerts</p>
          <p className="text-2xl font-bold text-white">{alerts.length}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-8">
        {['all', 'Unresolved', 'Acknowledged', 'Resolved'].map(status => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filterStatus === status
                ? 'text-white'
                : 'text-gray-300 hover:opacity-80'
            }`}
            style={{
              backgroundColor: filterStatus === status ? '#2563EB' : '#1c1f26',
              border: `1px solid ${filterStatus === status ? '#2563EB' : 'rgba(107, 114, 128, 0.5)'}`,
            }}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {/* Alerts List */}
      <div className="space-y-4">
        {filteredAlerts.map((alert) => (
          <div
            key={alert.id}
            className={`rounded-lg p-6 border-2`}
            style={{
              backgroundColor: '#0f1115',
              borderColor: alert.status === 'Unresolved' ? 'rgba(239, 68, 68, 0.3)' : alert.status === 'Acknowledged' ? 'rgba(245, 158, 11, 0.3)' : 'rgba(16, 185, 129, 0.3)',
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <AlertTriangle className={`w-5 h-5 ${getThreatColor(alert.threatLevel).split(' ')[1]}`} />
                  <div>
                    <h3 className="font-bold text-white text-lg">{alert.weaponType} Detected</h3>
                    <p className="text-sm text-slate-400">Alert ID: {alert.id}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-4">
                  <div>
                    <p className="text-slate-400 text-xs">Camera ID</p>
                    <p className="text-white font-semibold">{alert.cameraId}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs">Location</p>
                    <p className="text-white font-semibold">{alert.location}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs">Confidence</p>
                    <p className="text-white font-semibold">{alert.confidence}%</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs">Reported By</p>
                    <p className="text-white font-semibold">{alert.reportedBy}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs">Time</p>
                    <p className="text-white font-semibold">{alert.timestamp}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 mt-4">
                  <span className={`text-xs font-bold px-3 py-1 rounded ${getThreatColor(alert.threatLevel)}`}>
                    {alert.threatLevel} Threat
                  </span>
                  <span className={`text-xs font-bold px-3 py-1 rounded bg-slate-700 text-slate-300`}>
                    {alert.status}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {alert.status === 'Unresolved' && (
                  <>
                    <button
                      onClick={() => handleAcknowledge(alert.id)}
                      className="flex items-center gap-2 bg-orange-500/20 hover:bg-orange-500/30 text-orange-400 px-3 py-2 rounded-lg text-sm transition-colors"
                    >
                      <Check className="w-4 h-4" />
                      Acknowledge
                    </button>
                    <button
                      onClick={() => handleResolve(alert.id)}
                      className="flex items-center gap-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 px-3 py-2 rounded-lg text-sm transition-colors"
                    >
                      <Check className="w-4 h-4" />
                      Resolve
                    </button>
                  </>
                )}
                {alert.status === 'Acknowledged' && (
                  <button
                    onClick={() => handleResolve(alert.id)}
                    className="flex items-center gap-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 px-3 py-2 rounded-lg text-sm transition-colors"
                  >
                    <Check className="w-4 h-4" />
                    Resolve
                  </button>
                )}
                {!alert.forwardedToPolice && (
                  <button
                    onClick={() => handleForwardToPolice(alert.id)}
                    className="flex items-center gap-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 px-3 py-2 rounded-lg text-sm transition-colors"
                    title="Forward alert to police department"
                  >
                    <Send className="w-4 h-4" />
                    Forward to Police
                  </button>
                )}
                {alert.forwardedToPolice && (
                  <div className="flex items-center gap-2 bg-blue-500/10 text-blue-400 px-3 py-2 rounded-lg text-sm border border-blue-500/30">
                    <Send className="w-4 h-4" />
                    Forwarded to Police
                  </div>
                )}
                <button
                  onClick={() => handleDelete(alert.id)}
                  className="flex items-center gap-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 px-3 py-2 rounded-lg text-sm transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
