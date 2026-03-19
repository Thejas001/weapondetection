'use client';

import { useState } from 'react';
import { Search, Download, Filter } from 'lucide-react';

interface Log {
  id: string;
  timestamp: string;
  type: 'Login' | 'Detection' | 'Error' | 'System';
  message: string;
  user: string;
  status: 'Success' | 'Warning' | 'Error';
}

const mockLogs: Log[] = [
  { id: 'L001', timestamp: '2024-02-24 14:35', type: 'Login', message: 'Admin user logged in', user: 'Admin User', status: 'Success' },
  { id: 'L002', timestamp: '2024-02-24 14:32', type: 'Detection', message: 'Gun detected in Main Entrance', user: 'System', status: 'Success' },
  { id: 'L003', timestamp: '2024-02-24 14:15', type: 'Detection', message: 'Knife detected in Parking Lot', user: 'System', status: 'Success' },
  { id: 'L004', timestamp: '2024-02-24 14:05', type: 'System', message: 'Model retraining started', user: 'Admin User', status: 'Warning' },
  { id: 'L005', timestamp: '2024-02-24 13:50', type: 'Error', message: 'Camera 004 connection lost', user: 'System', status: 'Error' },
  { id: 'L006', timestamp: '2024-02-24 13:45', type: 'System', message: 'Network latency detected', user: 'System', status: 'Warning' },
  { id: 'L007', timestamp: '2024-02-24 13:30', type: 'Login', message: 'Admin user logged out', user: 'Admin User', status: 'Success' },
  { id: 'L008', timestamp: '2024-02-24 12:15', type: 'Detection', message: 'False positive filtered', user: 'System', status: 'Success' },
];

export function SystemLogs() {
  const [logs, setLogs] = useState(mockLogs);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.user.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || log.type === filterType;
    return matchesSearch && matchesType;
  });

  const getTypeColor = (type: string) => {
    switch(type) {
      case 'Login': return 'bg-blue-500/10 text-blue-400';
      case 'Detection': return 'bg-cyan-500/10 text-cyan-400';
      case 'Error': return 'bg-red-500/10 text-red-400';
      case 'System': return 'bg-purple-500/10 text-purple-400';
      default: return 'bg-slate-500/10 text-slate-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'Success': return '✓';
      case 'Warning': return '⚠';
      case 'Error': return '✕';
      default: return '•';
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Success': return 'text-green-400';
      case 'Warning': return 'text-orange-400';
      case 'Error': return 'text-red-400';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">System Logs</h1>
          <p className="text-slate-400 mt-1">Monitor system activity and events</p>
        </div>
        <button className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-600 text-white px-4 py-2 rounded-lg transition-colors">
          <Download className="w-4 h-4" />
          Export
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-green-500/30 rounded-lg p-4">
          <p className="text-slate-400 text-sm">Success Events</p>
          <p className="text-2xl font-bold text-green-400">{logs.filter(l => l.status === 'Success').length}</p>
        </div>
        <div className="bg-slate-900 border border-orange-500/30 rounded-lg p-4">
          <p className="text-slate-400 text-sm">Warnings</p>
          <p className="text-2xl font-bold text-orange-400">{logs.filter(l => l.status === 'Warning').length}</p>
        </div>
        <div className="bg-slate-900 border border-red-500/30 rounded-lg p-4">
          <p className="text-slate-400 text-sm">Errors</p>
          <p className="text-2xl font-bold text-red-400">{logs.filter(l => l.status === 'Error').length}</p>
        </div>
        <div className="bg-slate-900 border border-slate-700 rounded-lg p-4">
          <p className="text-slate-400 text-sm">Total Events</p>
          <p className="text-2xl font-bold text-white">{logs.length}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search logs..."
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
            <option value="all">All Types</option>
            <option value="Login">Login</option>
            <option value="Detection">Detection</option>
            <option value="System">System</option>
            <option value="Error">Error</option>
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-800/50">
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Timestamp</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Type</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Message</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">User</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-slate-300">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log) => (
                <tr key={log.id} className="border-b border-slate-800 hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 text-white text-sm font-mono">{log.timestamp}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-bold px-2 py-1 rounded ${getTypeColor(log.type)}`}>
                      {log.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-300 text-sm">{log.message}</td>
                  <td className="px-6 py-4 text-slate-400 text-sm">{log.user}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`font-bold text-lg ${getStatusColor(log.status)}`}>
                      {getStatusIcon(log.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-slate-400 text-sm">
          Showing {filteredLogs.length} of {logs.length} logs
        </p>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors text-sm">
            Previous
          </button>
          <button className="px-4 py-2 bg-blue-500 text-white rounded-lg transition-colors text-sm">
            1
          </button>
          <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors text-sm">
            2
          </button>
          <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors text-sm">
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
