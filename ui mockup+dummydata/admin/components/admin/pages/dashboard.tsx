'use client';

export function Dashboard() {

  const recentActivity = [
    {
      title: 'Gun Detected',
      status: 'Critical',
      statusClass: 'text-red-500 bg-red-500/10 border border-red-500/20',
      user: 'John Smith',
      location: 'Camera 3 - Main Entrance',
      confidence: '94.2%',
      time: '2 min ago',
    },
    {
      title: 'Knife Detected',
      status: 'Warning',
      statusClass: 'text-yellow-500 bg-yellow-500/10 border border-yellow-500/20',
      user: 'Sarah Johnson',
      location: 'Camera 7 - Parking Lot',
      confidence: '87.5%',
      time: '15 min ago',
    },
    {
      title: 'Gun Detected',
      status: 'Acknowledged',
      statusClass: 'text-blue-500 bg-blue-500/10 border border-blue-500/20',
      user: 'Mike Chen',
      location: 'Camera 1 - Lobby',
      confidence: '91.8%',
      time: '1 hour ago',
    },
    {
      title: 'Knife Detected',
      status: 'Acknowledged',
      statusClass: 'text-blue-500 bg-blue-500/10 border border-blue-500/20',
      user: 'Emma Davis',
      location: 'Camera 5 - Corridor B',
      confidence: '78.3%',
      time: '3 hours ago',
    },
    {
      title: 'Gun Detected',
      status: 'Resolved',
      statusClass: 'text-green-500 bg-green-500/10 border border-green-500/20',
      user: 'John Smith',
      location: 'Camera 2 - Side Gate',
      confidence: '96.1%',
      time: '5 hours ago',
    },
  ];

  const systemStatus = [
    {
      name: 'Camera Network',
      description: '8 of 10 cameras active',
      status: 'Online',
      dotClass: 'bg-green-500',
      statusClass: 'text-green-500',
    },
    {
      name: 'AI Processing Server',
      description: 'GPU utilization: 42%',
      status: 'Online',
      dotClass: 'bg-green-500',
      statusClass: 'text-green-500',
    },
    {
      name: 'Detection Engine',
      description: 'YOLOv8 model loaded',
      status: 'Online',
      dotClass: 'bg-green-500',
      statusClass: 'text-green-500',
    },
    {
      name: 'Network Status',
      description: 'Latency: 120ms (elevated)',
      status: 'Degraded',
      dotClass: 'bg-yellow-500',
      statusClass: 'text-yellow-500',
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-xl font-bold text-white mb-1">Dashboard</h1>
        <p className="text-sm text-gray-400">Security monitoring overview</p>
      </div>

      {/* Main Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-gray-900 rounded-xl border border-gray-700/50 shadow-sm flex flex-col">
          <div className="p-5 border-b border-gray-700/50">
            <h3 className="text-sm font-semibold text-white">Recent Activity</h3>
            <p className="text-[11px] text-gray-400 mt-1">Latest detection events</p>
          </div>
          <div className="p-5 space-y-4 flex-1">
            {recentActivity.map((activity, index) => (
              <div
                key={index}
                className="flex items-start justify-between pb-4 border-b border-gray-800/50 last:border-0 last:pb-0"
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-1">
                    <span className="text-sm font-semibold text-white">{activity.title}</span>
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${activity.statusClass}`}>
                      {activity.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mb-1">{activity.location}</p>
                  <p className="text-xs text-gray-500">Reported by: <span className="text-gray-300">{activity.user}</span></p>
                </div>
                <div className="text-right ml-4">
                  <p className="text-sm font-mono text-gray-300">{activity.confidence}</p>
                  <p className="text-[10px] text-gray-500 mt-0.5">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* System Status */}
        <div className="bg-gray-900 rounded-xl border border-gray-700/50 shadow-sm flex flex-col">
          <div className="p-5 border-b border-gray-700/50">
            <h3 className="text-sm font-semibold text-white">System Status</h3>
            <p className="text-[11px] text-gray-400 mt-1">Infrastructure health</p>
          </div>
          <div className="p-5 space-y-4 flex-1">
            {systemStatus.map((status, index) => (
              <div
                key={index}
                className="flex items-center justify-between pb-4 border-b border-gray-800/50 last:border-0 last:pb-0"
              >
                <div>
                  <p className="text-sm font-semibold text-white">{status.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{status.description}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className={`w-2 h-2 rounded-full ${status.dotClass}`}></div>
                  <span className={`text-xs font-semibold ${status.statusClass}`}>{status.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
